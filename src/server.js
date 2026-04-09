import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { checkConnection } from './database/index.js';
import routes from './routes/index.js';
import { config } from './config/index.js';

const app = express();
const PORT = config.server.port;

// Middleware
app.use(cors(config.server.cors));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'NNV Store API',
    version: '1.0.0',
    endpoints: {
      catalog: 'GET /catalog?page=1&per_page=20&category=shkafy',
      catalogCategories: 'GET /catalog/categories',
      product: 'GET /catalog/:id',
      search: 'GET /api/search?q=query',
      contactRequest: 'POST /contact-request',
      cartRequest: 'POST /cart-request'
    }
  });
});

app.use('', routes);

// Проверка здоровья
app.get('/health', async (req, res) => {
  const dbConnected = await checkConnection();
  res.json({
    success: true,
    status: 'OK',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Маршрут ${req.method} ${req.originalUrl} не найден`
  });
});

// Обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err);
  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера'
  });
});

// Запуск сервера
async function startServer() {
  const dbConnected = await checkConnection();
  if (!dbConnected) {
    console.error('❌ Не удалось подключиться к базе данных');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
    console.log(`✅ Готов к работе!`);
  });
}

startServer();

process.on('SIGINT', () => {
  console.log('\n🛑 Завершение работы сервера...');
  process.exit(0);
});
