const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

const envPath = path.resolve(__dirname, '..', '.env');

function readEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error('Missing ECOMMERCE/.env. Run "npm run setup:env" first.');
    process.exit(1);
  }

  const values = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return values;
}

async function checkDatabase() {
  const env = readEnv(envPath);
  const host = env.DB_HOST || 'localhost';
  const port = Number(env.DB_PORT) || 5432;
  const database = env.DB_NAME || '241914_Ecommerce';
  const user = env.DB_USER || 'postgres';
  const password = env.DB_PASSWORD || '';

  if (!password || password === 'your-postgres-password') {
    console.error('Set DB_PASSWORD in ECOMMERCE/.env before checking PostgreSQL.');
    process.exit(1);
  }

  console.log(`Checking PostgreSQL database "${database}" at ${host}:${port}...`);

  const pool = new Pool({
    host,
    port,
    database,
    user,
    password,
    ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  try {
    const result = await pool.query(`
      SELECT current_database() AS database,
             current_user AS username,
             version()
    `);
    console.log(`Database: ${result.rows[0].database}`);
    console.log(`User: ${result.rows[0].username}`);
    console.log('PostgreSQL connection successful.');
  } catch (error) {
    console.error(error.message || 'Unable to connect to PostgreSQL.');
    console.error('Check DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD in ECOMMERCE/.env.');
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

checkDatabase();
