import app from './app';
import config from './config';
import { cleanupJob } from './jobs/cleanupJob';

const server = app.listen(config.port, () => {
  console.log(`Server is running on http://localhost:${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
  
  // Start cleanup job for orphaned streaming messages
  console.log('Starting cleanup job for orphaned streaming messages...');
  const cleanupInterval = cleanupJob.startPeriodicCleanup(5, 30); // Every 5 minutes, cleanup records older than 30 minutes
  
  // Store cleanup interval for graceful shutdown
  (server as any).cleanupInterval = cleanupInterval;
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  
  // Stop cleanup job
  if ((server as any).cleanupInterval) {
    cleanupJob.stopPeriodicCleanup((server as any).cleanupInterval);
  }
  
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  
  // Stop cleanup job
  if ((server as any).cleanupInterval) {
    cleanupJob.stopPeriodicCleanup((server as any).cleanupInterval);
  }
  
  server.close(() => {
    console.log('Process terminated');
  });
});

export default server;