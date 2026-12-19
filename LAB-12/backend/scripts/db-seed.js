const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');
const dotenv = require('dotenv');

const envPath = path.resolve(__dirname, '..', '.env');

const products = [
  ['Studio Wireless Headphones', 'Audio', 'A starter product for testing the new store database.', 129, 24, 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=1200&q=80'],
];

async function seed() {
  if (!fs.existsSync(envPath)) {
    throw new Error('Missing backend/.env. Run "npm run setup:env" first.');
  }

  const env = dotenv.parse(fs.readFileSync(envPath));
  const pool = new Pool({
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 5432,
    database: env.DB_NAME || '241914_Ecommerce',
    user: env.DB_USER || 'postgres',
    password: env.DB_PASSWORD || '',
    ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  const client = await pool.connect();
  let inserted = 0;

  try {
    await client.query('BEGIN');
    await client.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT');

    const insertSql = [
      'INSERT INTO products (name, category, description, price, stock, image_url)',
      'SELECT $1::varchar, $2::varchar, $3::text, $4::numeric, $5::integer, $6::text',
      'WHERE NOT EXISTS (SELECT 1 FROM products WHERE LOWER(name) = LOWER($1::varchar))',
      'RETURNING id',
    ].join(' ');
    const updateSql = [
      'UPDATE products SET image_url = $2::text',
      'WHERE LOWER(name) = LOWER($1::varchar) AND (image_url IS NULL OR BTRIM(image_url) = \'\')',
    ].join(' ');

    for (const product of products) {
      const result = await client.query(insertSql, product);
      inserted += result.rowCount;
      await client.query(updateSql, [product[0], product[5]]);
    }

    await client.query('COMMIT');
    console.log('Catalog seed complete. Added ' + inserted + ' missing products; existing products were kept.');
    console.log('Admin accounts are created from ADMIN_EMAIL and ADMIN_PASSWORD when the API starts.');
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
