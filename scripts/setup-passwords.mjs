import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { hashPassword } from '../api/_lib/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');

function askHidden(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });

    const originalWrite = rl._writeToOutput;
    rl._writeToOutput = function writeMasked(str) {
      if (rl.stdoutMuted) {
        if (str === '\r\n' || str === '\n' || str === '\r') {
          originalWrite.call(rl, '\n');
        } else {
          originalWrite.call(rl, '*');
        }
      } else {
        originalWrite.call(rl, str);
      }
    };

    rl.stdoutMuted = false;
    rl.question(promptText, (answer) => {
      rl.stdoutMuted = false;
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
    rl.stdoutMuted = true;
  });
}

function upsertEnvVars(updates) {
  let existing = '';
  if (fs.existsSync(ENV_PATH)) {
    existing = fs.readFileSync(ENV_PATH, 'utf8');
  }

  const lines = existing ? existing.split(/\r?\n/) : [];
  const seen = new Set();
  const nextLines = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return line;
    const eq = trimmed.indexOf('=');
    if (eq === -1) return line;
    const key = trimmed.slice(0, eq).trim();
    if (key in updates) {
      seen.add(key);
      return `${key}=${updates[key]}`;
    }
    return line;
  });

  for (const [k, v] of Object.entries(updates)) {
    if (!seen.has(k)) {
      nextLines.push(`${k}=${v}`);
    }
  }

  fs.writeFileSync(
    ENV_PATH,
    nextLines.filter((l, i, arr) => i < arr.length - 1 || l !== '').join('\n') + '\n',
    'utf8'
  );
}

async function main() {
  console.log('\n=== OUR LITTLE UNIVERSE — Password Hash Setup ===');
  console.log('Your secret password is hashed locally with salted scrypt. Plaintext is never saved.\n');

  const password = await askHidden('Enter your secret universe password: ');
  if (password.length < 4) {
    console.error('Error: Password must be at least 4 characters.');
    process.exit(1);
  }

  const hash = hashPassword(password);

  let sessionSecret = '';
  if (fs.existsSync(ENV_PATH)) {
    const match = fs.readFileSync(ENV_PATH, 'utf8').match(/^SESSION_SECRET=(.+)$/m);
    if (match) sessionSecret = match[1].trim();
  }
  if (!sessionSecret) {
    sessionSecret = crypto.randomBytes(32).toString('hex');
  }

  upsertEnvVars({
    PORT: '3001',
    ALLOWED_FIRST_NAME: 'Thara',
    ALLOWED_SECOND_NAME: 'Thiru',
    UNIVERSE_PASSWORD_HASH: hash,
    SESSION_SECRET: sessionSecret,
  });

  console.log('Saved salted scrypt hash to local .env (gitignored).\n');
  console.log('Set these exact variables in Vercel -> Project Settings -> Environment Variables:');
  console.log('------------------------------------------------------------------------');
  console.log(`UNIVERSE_PASSWORD_HASH=${hash}`);
  console.log(`SESSION_SECRET=${sessionSecret}`);
  console.log('------------------------------------------------------------------------\n');
}

main();
