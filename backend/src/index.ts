import express from 'express';
import cors from 'cors';
import { config as loadEnv } from 'dotenv';

// Load environment variables first
loadEnv();

import { getConfig } from './config/index.js';
import { createConfiguredContainer } from './config/services.config.js';
import { createConversationRoutes } from './api/routes/conversation.routes.js';
import { createStoryRoutes } from './api/routes/stories.routes.js';
import { createHealthRoutes } from './api/routes/health.routes.js';
import { errorHandler, notFoundHandler } from './api/middleware/errorHandler.js';
import { requestLogger } from './api/middleware/requestLogger.js';
import logger from './shared/utils/logger.js';

async function bootstrap() {
  const config = getConfig();
  
  logger.info('Starting Success Stories Agent API', {
    environment: config.nodeEnv,
    llmProvider: config.llmProvider,
    storageProvider: config.storageProvider
  });

  // Create DI container with configured services
  const container = createConfiguredContainer();
  logger.info('Service container configured', {
    services: container.getRegisteredServices()
  });

  // Create Express app
  const app = express();

  // Middleware (CORS: allow comma-separated origins for GitHub Pages + localhost)
  const corsOrigins = config.corsOrigin.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors({
    origin: corsOrigins.length > 1 ? corsOrigins : config.corsOrigin,
    credentials: true
  }));
  app.use(express.json());
  app.use(requestLogger);

  // Routes
  app.use('/api/conversations', createConversationRoutes(container));
  app.use('/api/stories', createStoryRoutes(container));
  app.use('/health', createHealthRoutes(container));

  // API info endpoint
  app.get('/api', (req, res) => {
    res.json({
      name: 'Success Stories Agent API',
      version: '1.0.0',
      endpoints: {
        conversations: '/api/conversations',
        stories: '/api/stories',
        health: '/health'
      },
      documentation: '/api/docs'
    });
  });

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  // Start server
  const server = app.listen(config.port, () => {
    logger.info(`Server running on http://localhost:${config.port}`);
    logger.info(`API documentation available at http://localhost:${config.port}/api`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch(error => {
  logger.logError(error);
  process.exit(1);
});
