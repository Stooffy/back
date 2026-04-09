import dotenv from 'dotenv';
import { dbConfig } from './db.js';
import { serverConfig } from './server.js';

dotenv.config();

const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = required.filter(key => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

export const config = {
  db: dbConfig,
  server: serverConfig,
  rateLimit: {
    windowMs: 60 * 1000,
    max: 100
  }
};
