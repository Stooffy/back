import fs from 'fs';
import path from 'path';
import process from 'process';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const relativePath = process.argv[2];
if (!relativePath) {
  console.error('Usage: node src/database/run-sql.js <sql-file>');
  process.exit(1);
}

const sqlPath = path.resolve(process.cwd(), relativePath);
if (!fs.existsSync(sqlPath)) {
  console.error(`SQL file not found: ${sqlPath}`);
  process.exit(1);
}

const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing env vars: ${missing.join(', ')}`);
  process.exit(1);
}

const sqlRaw = fs.readFileSync(sqlPath, 'utf8');
const statements = sqlRaw
  .split(/;\s*\n/g)
  .map((s) => s.trim())
  .filter((s) => s.length > 0 && !s.startsWith('--'));

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number.parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  multipleStatements: false
});

try {
  for (const statement of statements) {
    await connection.query(statement);
  }
  console.log(`Applied SQL file: ${relativePath}`);
} finally {
  await connection.end();
}
