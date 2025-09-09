import express from 'express';
import cors from 'cors';
import config from './config';
import apiRoutes from './routes';
import esp32Routes from './routes/esp32Routes';
import { errorHandler } from './middleware/errorHandler';
import { FileService } from './services/fileService';

const app = express();
const fileService = new FileService();

// Middleware
app.use(cors({
  origin: config.corsOrigin
}));

// ESP32からの生WAVバイナリ受信用のraw bodyパーサー
// /api/audio/esp32パスのみraw bodyを使用
app.use('/api/audio/esp32', express.raw({
  type: 'audio/wav',
  limit: '50mb' // ESP32からの音声ファイルサイズ制限
}));

// その他のエンドポイント用のJSONパーサー
app.use(express.json());

// Static file serving for uploaded files
app.use('/uploads', express.static(fileService.getUploadPath()));

// API routes
app.use('/api', apiRoutes);

// ESP32 routes (raw binary upload)
app.use('/api/audio', esp32Routes);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;