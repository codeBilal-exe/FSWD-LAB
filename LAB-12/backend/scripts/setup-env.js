const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const dotenv = require('dotenv');

const projectDir = path.resolve(__dirname, '..');
const source = path.join(projectDir, '.env.example');
const target = path.join(projectDir, '.env');
const defaultDatabase = '241914_Ecommerce';

function createPrompt() {
  const prompt = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: Boolean(process.stdin.isTTY),
  });

  prompt.stdoutMuted = false;
  prompt._writeToOutput = function writePromptOutput(value) {
    if (!this.stdoutMuted) {
      this.output.write(value);
    } else if (value.includes('\n')) {
      this.output.write('\n');
    }
  };

  return prompt;
}

function ask(prompt, question) {
  return new Promise((resolve) => prompt.question(question, resolve));
}

async function askSecret(prompt, question) {
  process.stdout.write(question + '\n> ');
  prompt.stdoutMuted = true;
  const value = await ask(prompt, '');
  prompt.stdoutMuted = false;
  return value;
}

function setEnvValue(contents, key, value) {
  const line = new RegExp('^' + key + '=.*$', 'm');
  const serialized = key + '=' + JSON.stringify(value);
  if (line.test(contents)) return contents.replace(line, serialized);
  return contents.trimEnd() + '\n' + serialized + '\n';
}

async function setup() {
  if (!fs.existsSync(source)) throw new Error('Missing .env.example file.');

  const exists = fs.existsSync(target);
  const contents = fs.readFileSync(exists ? target : source, 'utf8');
  const current = dotenv.parse(contents);
  const askDatabaseName = !exists || !current.DB_NAME;
  const askDatabasePassword =
    !exists || !current.DB_PASSWORD || current.DB_PASSWORD === 'your-postgres-password';
  const askAdminPassword =
    !exists || !current.ADMIN_PASSWORD || current.ADMIN_PASSWORD === 'ChangeThisAdminPassword123!';
  const createJwtSecret =
    !exists ||
    !current.JWT_SECRET ||
    current.JWT_SECRET === 'replace-this-with-a-long-random-secret';

  if (!askDatabaseName && !askDatabasePassword && !askAdminPassword && !createJwtSecret) {
    console.log('.env already has configured credentials; existing configuration was not changed.');
    return;
  }
  if (!process.stdin.isTTY) {
    throw new Error('Credential setup needs an interactive terminal so passwords can be entered privately.');
  }

  const prompt = createPrompt();
  try {
    console.log((exists ? 'Complete the Lab 12 backend configuration.' : 'Configure the Lab 12 backend.') + ' Password input is hidden.');

    let databaseName = current.DB_NAME || defaultDatabase;
    if (askDatabaseName) {
      const databaseAnswer = (await ask(prompt, 'Database name [' + databaseName + ']: ')).trim();
      databaseName = databaseAnswer || databaseName;
      if (!databaseName || /[\r\n]/.test(databaseName)) {
        throw new Error('Database name must be a non-empty single-line value.');
      }
    }

    let databasePassword = current.DB_PASSWORD;
    if (askDatabasePassword) {
      databasePassword = await askSecret(prompt, 'PostgreSQL DB password (input hidden; press Enter when done):');
      if (!databasePassword || /[\r\n]/.test(databasePassword) || databasePassword === 'your-postgres-password') {
        throw new Error('Enter a real PostgreSQL password on one line.');
      }
    }

    let adminPassword = current.ADMIN_PASSWORD;
    if (askAdminPassword) {
      adminPassword = await askSecret(prompt, 'Store admin password (8+ characters; input hidden; press Enter when done):');
      if (
        adminPassword.length < 8 ||
        /[\r\n]/.test(adminPassword) ||
        adminPassword === 'ChangeThisAdminPassword123!'
      ) {
        throw new Error('Choose an admin password of at least 8 characters on one line.');
      }
    }

    let updated = contents;
    if (askDatabaseName) updated = setEnvValue(updated, 'DB_NAME', databaseName);
    if (askDatabasePassword) updated = setEnvValue(updated, 'DB_PASSWORD', databasePassword);
    if (askAdminPassword) updated = setEnvValue(updated, 'ADMIN_PASSWORD', adminPassword);
    if (createJwtSecret) {
      updated = setEnvValue(updated, 'JWT_SECRET', crypto.randomBytes(48).toString('base64url'));
    }

    fs.writeFileSync(target, updated, { encoding: 'utf8', mode: 0o600 });
    console.log((exists ? 'Updated' : 'Created') + ' backend/.env with the requested settings.');
    if (createJwtSecret) console.log('A new random JWT secret was generated automatically.');
    console.log('The administrator email remains the value configured in .env.example.');
  } finally {
    prompt.close();
  }
}

setup().catch((error) => {
  console.error(error.message || 'Could not configure backend/.env.');
  process.exitCode = 1;
});
