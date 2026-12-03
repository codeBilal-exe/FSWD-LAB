const fs = require('node:fs');
const path = require('node:path');

const projectDir = path.resolve(__dirname, '..');
const source = path.join(projectDir, '.env.example');
const target = path.join(projectDir, '.env');

if (!fs.existsSync(source)) {
  console.error('Missing .env.example file');
  process.exit(1);
}

if (fs.existsSync(target)) {
  console.log('.env already exists; existing configuration was not changed.');
  process.exit(0);
}

fs.copyFileSync(source, target);
console.log('Created ECOMMERCE/.env from .env.example');
console.log('Update DB_PASSWORD, JWT_SECRET, and ADMIN_PASSWORD before starting the API.');
