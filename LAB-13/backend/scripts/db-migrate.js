const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');
const dotenv = require('dotenv');

const envPath = path.resolve(__dirname, '..', '.env');

function readEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('Missing ECOMMERCE/.env. Run "npm run setup:env" first.');
  }

  return dotenv.parse(fs.readFileSync(filePath));
}

function quoteIdentifier(value) {
  return `"${value.replace(/"/g, '""')}"`;
}

async function migrate() {
  const env = readEnv(envPath);
  const config = {
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 5432,
    database: env.DB_NAME || '241914_Ecommerce',
    user: env.DB_USER || 'postgres',
    password: env.DB_PASSWORD || '',
    ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };

  if (!config.password || config.password === 'your-postgres-password') {
    throw new Error('Set DB_PASSWORD in ECOMMERCE/.env before running migrations.');
  }

  let pool = new Pool(config);

  try {
    await pool.query('SELECT 1');
  } catch (error) {
    if (error.code !== '3D000') throw error;

    await pool.end();
    const maintenancePool = new Pool({ ...config, database: 'postgres' });
    try {
      await maintenancePool.query(`CREATE DATABASE ${quoteIdentifier(config.database)}`);
      console.log(`Created PostgreSQL database ${config.database}.`);
    } finally {
      await maintenancePool.end();
    }
    pool = new Pool(config);
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'customer')),
        customer_id INTEGER,
        password_hash TEXT NOT NULL,
        password_salt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS customers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        price NUMERIC(12,2) NOT NULL CHECK (price >= 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        customer_name VARCHAR(200) NOT NULL,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
        comment TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS carts (
        id SERIAL PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        UNIQUE (customer_id, product_id)
      );

      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        total NUMERIC(12,2) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'placed',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS shipping_address JSONB,
        ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30) NOT NULL DEFAULT 'cash_on_delivery',
        ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) NOT NULL DEFAULT 'pending';
      UPDATE orders SET payment_status = 'paid'
        WHERE status = 'delivered' AND payment_status = 'pending';

      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL,
        name VARCHAR(200) NOT NULL,
        price NUMERIC(12,2) NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0)
      );

      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'users_customer_id_fkey'
        ) THEN
          ALTER TABLE users ADD CONSTRAINT users_customer_id_fkey
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL;
        END IF;
      END $$;

      INSERT INTO products (name, category, description, price, stock)
      SELECT seed.name, seed.category, seed.description, seed.price, seed.stock
      FROM (VALUES
        ('Studio Wireless Headphones', 'Audio', 'A starter product for testing the new store database.', 129, 24)
      ) AS seed(name, category, description, price, stock)
      WHERE NOT EXISTS (SELECT 1 FROM products);
    `);

    await pool.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT');
    await pool.query([
      'UPDATE products',
      'SET image_url = seed.image_url',
      'FROM (VALUES',
      "  ('Studio Wireless Headphones', 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Everyday Carry Tote', 'https://images.unsplash.com/photo-1548863227-3af567fc3b27?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Form Everyday Watch', 'https://images.unsplash.com/photo-1770068753173-be09b0fdb43c?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Move Everyday Sneakers', 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Pocket Film Camera', 'https://images.unsplash.com/photo-1516962126636-27ad087061cc?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Halo Portable Lamp', 'https://images.unsplash.com/photo-1517862774645-dd398fbfaffa?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Cloud Knit Throw', 'https://images.unsplash.com/photo-1737061335319-c31e624d695e?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Arc Ceramic Mug Set', 'https://images.unsplash.com/photo-1586011591237-2772414429d2?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Nordic Desk Chair', 'https://images.unsplash.com/photo-1748887522257-bf1053e860f9?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Pocket Power Bank', 'https://images.unsplash.com/photo-1760708825913-65a50b3dc39b?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Minimal Steel Bottle', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80')",
      ') AS seed(name, image_url)',
      'WHERE LOWER(products.name) = LOWER(seed.name)',
    ].join('\n'));
    await pool.query(
      "UPDATE products SET image_url = 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=1200&q=80' WHERE image_url IS NULL OR BTRIM(image_url) = ''",
    );

    console.log(`PostgreSQL migration completed for database ${config.database}.`);
  } finally {
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
