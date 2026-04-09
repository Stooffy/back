import dotenv from 'dotenv';

dotenv.config();

export const serverConfig = {
  port: Number.parseInt(process.env.PORT || '8000', 10),
  cors: {
    origin: true,
    credentials: true
  }
};
