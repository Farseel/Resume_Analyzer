import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { createServer } from 'http';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Workaround: OpenAI SDK requires OPENAI_API_KEY, but we're using OpenRouter
// Set OPENAI_API_KEY to OPENROUTER_API_KEY to satisfy the SDK validation
if (process.env.OPENROUTER_API_KEY && !process.env.OPENAI_API_KEY) {
  process.env.OPENAI_API_KEY = process.env.OPENROUTER_API_KEY;
  console.log('✅ Using OpenRouter API key (aliased for OpenAI SDK compatibility)');
}

import {
  corsMiddleware,
  securityHeaders,
  requestLogger,
  errorHandler,
  notFoundHandler
} from './src/middleware/index.js';
import apiRoutes from './src/routes/index.js';
import SocketIOService from './src/services/SocketIOService.js';
import { initializeJobSources } from './src/controllers/externalJobsController.js';
import { logger } from './src/utils/logger.js';

const app = express();
const server = createServer(app);

const PORT = process.env.PORT || 5002;

// Connect to MongoDB
const connectDB = async () => {
  try {
    const mongoUri = process.env.NODE_ENV === 'production' 
      ? process.env.MONGODB_URI_PROD 
      : process.env.MONGODB_URI;

    logger.info(`Attempting to connect to MongoDB`);

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 10000,
      family: 4,
      maxPoolSize: 10,
      bufferCommands: false
    });
    
    logger.info(`MongoDB Connected successfully`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });
    
  } catch (error) {
    logger.error('Database connection failed:', error);
    logger.error('Error details:', error.message);
    logger.info('Server will continue without database connection');
  }
};

// Initialize database connection
connectDB();

// Trust proxy for rate limiting and IP detection
app.set('trust proxy', 1);

// Global rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 1000 : 10000, // Requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply global middleware
app.use(limiter);
app.use(compression());
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false // Disable CSP for development
}));
app.use(corsMiddleware);
app.use(securityHeaders);

// Request logging
if (process.env.NODE_ENV !== 'test') {
  app.use(requestLogger);
}

// Body parsing middleware
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb' 
}));

// Make io accessible to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// API health check
app.get('/health', (req, res) => {
  const healthData = {
    status: 'OK',
    message: 'AI Resume Assistant API is healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime()
  };

  res.status(200).json(healthData);
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'AI Resume Assistant API',
    version: '1.0.0',
    description: 'AI-powered resume building and job search assistance platform',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      resumes: '/api/v1/resumes',
      chat: '/api/v1/chat',
      jobs: '/api/v1/jobs'
    },
    documentation: {
      swagger: '/api/docs',
      postman: '/api/postman'
    }
  });
});

// API routes
app.use('/api', apiRoutes);

// Initialize Socket.IO service
const io = SocketIOService.initialize(server);

// Add socket service to app for use in other parts of the application
app.set('socketService', SocketIOService);

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed');
  });

  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed');
  } catch (error) {
    logger.error('Error closing MongoDB connection:', error);
  }

  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed');
  });

  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed');
  } catch (error) {
    logger.error('Error closing MongoDB connection:', error);
  }

  process.exit(0);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
server.listen(PORT, async () => {
  logger.info(`🚀 AI Resume Assistant API server running on port ${PORT}`);
  logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`📊 Health check available at: http://localhost:${PORT}/health`);
  logger.info(`📚 API documentation at: http://localhost:${PORT}/api`);
  
  // Initialize job sources after server starts
  await initializeJobSources();
});

export default app;
