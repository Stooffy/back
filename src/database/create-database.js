import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { dbConfig } from '../config/db.js';

dotenv.config();

const dbName = process.env.DB_NAME;
if (!dbName) {
  console.error('DB_NAME не задан в .env');
  process.exit(1);
}

const { database: _unusedDb, ...connectionOptions } = dbConfig;
const connection = await mysql.createConnection(connectionOptions);

try {
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  console.log(`✅ База данных "${dbName}" готова (создана или уже существовала).`);
} catch (err) {
  console.error('❌ Ошибка создания БД:', err.message);
  process.exit(1);
} finally {
  await connection.end();
}
