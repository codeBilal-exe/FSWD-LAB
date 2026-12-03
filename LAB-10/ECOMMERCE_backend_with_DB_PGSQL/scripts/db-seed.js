const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Pool } = require('pg');

const envPath = path.resolve(__dirname, '..', '.env');

function readEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('Missing ECOMMERCE/.env. Run "npm run setup:env" first.');
  }

  const values = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return values;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

async function seed() {
  const env = readEnv(envPath);
  const pool = new Pool({
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 5432,
    database: env.DB_NAME || '241914_Ecommerce',
    user: env.DB_USER || 'postgres',
    password: env.DB_PASSWORD || '',
    ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  const products = [
    ['Studio Wireless Headphones', 'Audio', 'Immersive sound with soft, all-day ear cushions.', 129, 24],
    ['Everyday Carry Tote', 'Accessories', 'A durable, roomy companion for your daily routine.', 58, 38],
    ['Form Everyday Watch', 'Accessories', 'A quiet classic for every day.', 89, 17],
    ['Halo Portable Lamp', 'Home', 'A softer glow, wherever you are.', 64, 21],
    ['Cloud Knit Throw', 'Home', 'A soft layer for slow mornings and quiet evenings.', 76, 13],
    ['Arc Ceramic Mug Set', 'Home', 'Hand-finished mugs made for everyday rituals.', 42, 31],
    ['Nordic Desk Chair', 'Furniture', 'Ergonomic chair with breathable mesh support.', 215, 12],
    ['Pocket Power Bank', 'Electronics', 'A compact 20,000 mAh fast-charging power bank.', 49, 45],
    ['Minimal Steel Bottle', 'Lifestyle', 'Reusable insulated bottle for hot and cold drinks.', 32, 50],
  ];

  const customers = [
    ['Bilal', 'bilal@example.com', 'Bilal123!'],
    ['Usaid', 'usaid@example.com', 'Usaid123!'],
    ['Usman', 'usman@example.com', 'Usman123!'],
  ];

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const product of products) {
      await client.query(`
        INSERT INTO products (name, category, description, price, stock)
        SELECT $1::varchar, $2::varchar, $3::text, $4::numeric, $5::integer
        WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = $1)
      `, product);
    }

    const adminEmail = (env.ADMIN_EMAIL || 'admin@frostline.local').toLowerCase();
    const existingAdmin = await client.query('SELECT id FROM users WHERE email = $1', [adminEmail]);

    if (existingAdmin.rows.length === 0) {
      const adminPassword = env.ADMIN_PASSWORD || 'Admin123!';
      const credentials = hashPassword(adminPassword);
      await client.query(`
        INSERT INTO users (name, email, role, customer_id, password_hash, password_salt)
        VALUES ($1, $2, 'admin', NULL, $3, $4)
      `, ['Store Admin', adminEmail, credentials.hash, credentials.salt]);
      console.log(`Seeded admin account: ${adminEmail}`);
    } else {
      console.log(`Admin account already exists: ${adminEmail}`);
    }

    const seededCustomerIds = {};

    for (const [name, email, password] of customers) {
      let customer = await client.query('SELECT id FROM customers WHERE email = $1', [email]);
      let customerId;

      if (customer.rows.length === 0) {
        customer = await client.query(`
          INSERT INTO customers (name, email) VALUES ($1, $2) RETURNING id
        `, [name, email]);
        customerId = customer.rows[0].id;
      } else {
        customerId = customer.rows[0].id;
      }

      seededCustomerIds[name] = customerId;

      const existingUser = await client.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existingUser.rows.length === 0) {
        const credentials = hashPassword(password);
        await client.query(`
          INSERT INTO users (name, email, role, customer_id, password_hash, password_salt)
          VALUES ($1, $2, 'customer', $3, $4, $5)
        `, [name, email, customerId, credentials.hash, credentials.salt]);
        console.log(`Seeded customer: ${name} (${email}) / ${password}`);
      } else {
        await client.query('UPDATE users SET customer_id = $1 WHERE email = $2', [customerId, email]);
        console.log(`Customer already exists: ${name} (${email})`);
      }
    }

    const headPhones = await client.query('SELECT id, price FROM products WHERE name = $1', ['Studio Wireless Headphones']);
    const tote = await client.query('SELECT id, price FROM products WHERE name = $1', ['Everyday Carry Tote']);
    const watch = await client.query('SELECT id, price FROM products WHERE name = $1', ['Form Everyday Watch']);
    const lamp = await client.query('SELECT id, price FROM products WHERE name = $1', ['Halo Portable Lamp']);

    const bilalId = seededCustomerIds.Bilal;
    const usaidId = seededCustomerIds.Usaid;
    const usmanId = seededCustomerIds.Usman;

    const reviews = [
      [headPhones.rows[0].id, bilalId, 'Bilal', 5, 'Excellent sound quality and very comfortable cushions.'],
      [tote.rows[0].id, usaidId, 'Usaid', 4, 'Spacious tote with a clean everyday design.'],
      [watch.rows[0].id, usmanId, 'Usman', 5, 'Simple, elegant, and comfortable to wear.'],
      [lamp.rows[0].id, bilalId, 'Bilal', 4, 'Perfect warm light for a desk or bedside table.'],
    ];

    for (const review of reviews) {
      await client.query(`
        INSERT INTO reviews (product_id, customer_id, customer_name, rating, comment)
        SELECT $1, $2, $3, $4, $5
        WHERE NOT EXISTS (
          SELECT 1 FROM reviews
          WHERE product_id = $1 AND customer_id = $2 AND comment = $5
        )
      `, review);
    }

    await client.query(`
      INSERT INTO carts (customer_id, product_id, quantity)
      SELECT $1, $2, 2
      WHERE NOT EXISTS (
        SELECT 1 FROM carts WHERE customer_id = $1 AND product_id = $2
      )
    `, [bilalId, headPhones.rows[0].id]);

    await client.query(`
      INSERT INTO carts (customer_id, product_id, quantity)
      SELECT $1, $2, 1
      WHERE NOT EXISTS (
        SELECT 1 FROM carts WHERE customer_id = $1 AND product_id = $2
      )
    `, [usaidId, tote.rows[0].id]);

    await client.query(`
      INSERT INTO carts (customer_id, product_id, quantity)
      SELECT $1, $2, 1
      WHERE NOT EXISTS (
        SELECT 1 FROM carts WHERE customer_id = $1 AND product_id = $2
      )
    `, [usmanId, watch.rows[0].id]);

    const existingBilalOrder = await client.query('SELECT id FROM orders WHERE customer_id = $1 LIMIT 1', [bilalId]);

    if (existingBilalOrder.rows.length === 0) {
      const total = Number(headPhones.rows[0].price) + Number(tote.rows[0].price);
      const order = await client.query(`
        INSERT INTO orders (customer_id, total, status)
        VALUES ($1, $2, 'placed') RETURNING id
      `, [bilalId, total]);
      const orderId = order.rows[0].id;

      await client.query(`
        INSERT INTO order_items (order_id, product_id, name, price, quantity)
        VALUES ($1, $2, 'Studio Wireless Headphones', $3, 1)
      `, [orderId, headPhones.rows[0].id, headPhones.rows[0].price]);

      await client.query(`
        INSERT INTO order_items (order_id, product_id, name, price, quantity)
        VALUES ($1, $2, 'Everyday Carry Tote', $3, 1)
      `, [orderId, tote.rows[0].id, tote.rows[0].price]);

      console.log(`Seeded Bilal order: ${orderId}`);
    }

    await client.query('COMMIT');

    console.log(`Seeded ${products.length} products.`);
    console.log(`Seeded 3 customer accounts: Bilal, Usaid, Usman.`);
    console.log('Seeded reviews, carts, an order, and order items.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
