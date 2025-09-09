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
// /api/audio/esp32/upload と /api/audio/esp32/stream/chunk パスでraw bodyを使用
app.use('/api/audio/esp32/upload', express.raw({
  type: 'audio/wav',
  limit: '50mb'
}));
app.use('/api/audio/esp32/stream/chunk', express.raw({
  type: 'audio/wav',
  limit: '10mb' // チャンクサイズ制限
}));

// その他のESP32ストリーミングエンドポイント用JSONパーサー
app.use('/api/audio/esp32/stream', express.json());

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