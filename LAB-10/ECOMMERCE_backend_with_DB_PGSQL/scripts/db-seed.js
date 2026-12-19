const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

function readEnv(filePath) {
  if (!fs.existsSync(filePath)) throw new Error('Missing backend/.env.');
  const values = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return values;
}

async function seed() {
  const env = readEnv(path.resolve(__dirname, '..', '.env'));
  const pool = new Pool({
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 5432,
    database: env.DB_NAME || '241914_Ecommerce',
    user: env.DB_USER || 'postgres',
    password: env.DB_PASSWORD || '',
    ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  try {
    const result = await pool.query(`
      INSERT INTO products (name, category, description, price, stock)
      SELECT $1::varchar, $2::varchar, $3::text, $4::numeric, $5::integer
      WHERE NOT EXISTS (SELECT 1 FROM products WHERE LOWER(name) = LOWER($1::varchar))
      RETURNING id
    `, ['Studio Wireless Headphones', 'Audio', 'A starter product for testing the store database.', 129, 24]);
    console.log(result.rowCount ? 'Seeded the single test product.' : 'The test product already exists; no duplicates added.');
    console.log('No demo customers, reviews, carts, or orders were seeded.');
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
