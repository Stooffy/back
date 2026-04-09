import fs from 'fs';
import { join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const sslPath = process.env.DB_SSL_CA ? join(process.cwd(), process.env.DB_SSL_CA) : null;

if (sslPath && !fs.existsSync(sslPath)) {
  console.error(`SSL certificate not found: ${sslPath}`);
  process.exit(1);
}

export const dbConfig = {
  host: process.env.DB_HOST,
  port: Number.parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: sslPath ? { ca: fs.readFileSync(sslPath) } : undefined
};
