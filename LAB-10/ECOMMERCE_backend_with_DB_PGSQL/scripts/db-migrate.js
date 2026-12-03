const fs = require('node:fs');
const path = require('node:path');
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
        ('Studio Wireless Headphones', 'Audio', 'Immersive sound with soft, all-day ear cushions.', 129, 24),
        ('Everyday Carry Tote', 'Accessories', 'A durable, roomy companion for your daily routine.', 58, 38),
        ('Form Everyday Watch', 'Accessories', 'A quiet classic for every day.', 89, 17),
        ('Halo Portable Lamp', 'Home', 'A softer glow, wherever you are.', 64, 21),
        ('Cloud Knit Throw', 'Home', 'A soft layer for slow mornings and quiet evenings.', 76, 13),
        ('Arc Ceramic Mug Set', 'Home', 'Hand-finished mugs made for everyday rituals.', 42, 31)
      ) AS seed(name, category, description, price, stock)
      WHERE NOT EXISTS (SELECT 1 FROM products);
    `);

    console.log(`PostgreSQL migration completed for database ${config.database}.`);
  } finally {
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
