import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { logRequest, logger } from './lib/logger';
import { errorHandler } from './lib/errors';
import { initializeWorkers } from './jobs/worker';
import { gracefulShutdown } from './lib/queue';

// Import routes
import projectsRouter from './routes/projects';
import applicationsRouter from './routes/applications';
import ingestRouter from './routes/ingest';
import authRouter from './routes/auth';
import jobsRouter from './routes/jobs';
import dashboardRouter from './routes/dashboard';
import hardeningRouter from './routes/hardening';
import scanningRouter from './routes/scanning';

const app = express();
const PORT = process.env['PORT'] || 4000;
const MONGODB_URI = process.env['MONGODB_URI'] || 'mongodb://localhost:27017/infra-mgmt';

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env['FRONTEND_URL'] || 'http://localhost:3000',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use(logRequest);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    requestId: (req as any).requestId 
  });
});

// API routes
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/ingest', ingestRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/hardening', hardeningRouter);
app.use('/api/scanning', scanningRouter);

// Error handling middleware (must be last)
app.use(errorHandler);

// Database connection
async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    logger.info('Connected to MongoDB');
  } catch (error) {
    logger.error({ error }, 'Failed to connect to MongoDB');
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully');
  await gracefulShutdown();
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully');
  await gracefulShutdown();
  await mongoose.connection.close();
  process.exit(0);
});

// Start server
async function startServer() {
  await connectDB();
  
  // Initialize job workers
  initializeWorkers();
  
  app.listen(PORT, () => {
    logger.info({ port: PORT }, 'Server started');
  });
}

// Only start server if this file is run directly
if (require.main === module) {
  startServer().catch((error) => {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  });
}

export default app; 