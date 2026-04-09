import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbName = process.env.DB_NAME;
if (!dbName) {
  console.error('DB_NAME не задан в .env');
  process.exit(1);
}

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number.parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
  // без database — подключаемся «в никуда», чтобы создать БД
});

try {
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  console.log(`✅ База данных "${dbName}" готова (создана или уже существовала).`);
} catch (err) {
  console.error('❌ Ошибка создания БД:', err.message);
  process.exit(1);
} finally {
  await connection.end();
}
