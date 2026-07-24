import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootEnvPath = path.resolve(__dirname, '../.env');

// Reliably load the root .env file
dotenv.config({ path: rootEnvPath });

// Environment status validation (never prints secret values)
const isDbConfigured = !!process.env.DATABASE_URL;
const isSessionSecretConfigured = !!process.env.SESSION_SECRET;

if (process.env.NODE_ENV !== 'test') {
  console.log(`[Devoraq Env Check] DATABASE_URL: ${isDbConfigured ? 'configured' : 'not configured'}`);
  console.log(`[Devoraq Env Check] SESSION_SECRET: ${isSessionSecretConfigured ? 'configured' : 'default'}`);
}
