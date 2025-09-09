import express from 'express';
import cors from 'cors';
import config from './config';
import apiRoutes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { FileService } from './services/fileService';

const app = express();
const fileService = new FileService();

// Middleware
app.use(cors({
  origin: config.corsOrigin
}));
app.use(express.json());

// Static file serving for uploaded files
app.use('/uploads', express.static(fileService.getUploadPath()));

// API routes
app.use('/api', apiRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;