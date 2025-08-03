import Queue from 'bull';
import { logger } from './logger';

// Redis configuration
const REDIS_URL = process.env['REDIS_URL'] || 'redis://localhost:6379';

// Check if we're in test environment and Redis is not available
const isTestEnvironment = process.env['NODE_ENV'] === 'test';
const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];

// Queue configurations
export const QUEUE_NAMES = {
  INVENTORY_PROCESSING: 'inventory-processing',
  VENDOR_SYNC: 'vendor-sync',
  SECURITY_SCAN: 'security-scan',
  PATCH_MANAGEMENT: 'patch-management',
  AUTOFIX: 'autofix',
  HARDEN: 'harden',
  SCAN: 'scan',
} as const;

// Create queues with fallback for test environment
let inventoryQueue: Queue.Queue;
let vendorSyncQueue: Queue.Queue;
let securityScanQueue: Queue.Queue;
let patchManagementQueue: Queue.Queue;
let autofixQueue: Queue.Queue;
let hardenQueue: Queue.Queue;
let scanQueue: Queue.Queue;

if (shouldUseMockQueue) {
  // Create mock queues for testing
  inventoryQueue = new Queue(QUEUE_NAMES.INVENTORY_PROCESSING, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
  vendorSyncQueue = new Queue(QUEUE_NAMES.VENDOR_SYNC, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
  securityScanQueue = new Queue(QUEUE_NAMES.SECURITY_SCAN, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
  patchManagementQueue = new Queue(QUEUE_NAMES.PATCH_MANAGEMENT, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
  autofixQueue = new Queue(QUEUE_NAMES.AUTOFIX, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
  hardenQueue = new Queue(QUEUE_NAMES.HARDEN, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
  scanQueue = new Queue(QUEUE_NAMES.SCAN, 'redis://localhost:6379', {
    redis: {
      port: 6379,
      host: 'localhost',
      maxRetriesPerRequest: null,
    },
  });
} else {
  // Create real queues
  inventoryQueue = new Queue(QUEUE_NAMES.INVENTORY_PROCESSING, REDIS_URL);
  vendorSyncQueue = new Queue(QUEUE_NAMES.VENDOR_SYNC, REDIS_URL);
  securityScanQueue = new Queue(QUEUE_NAMES.SECURITY_SCAN, REDIS_URL);
  patchManagementQueue = new Queue(QUEUE_NAMES.PATCH_MANAGEMENT, REDIS_URL);
  autofixQueue = new Queue(QUEUE_NAMES.AUTOFIX, REDIS_URL);
  hardenQueue = new Queue(QUEUE_NAMES.HARDEN, REDIS_URL);
  scanQueue = new Queue(QUEUE_NAMES.SCAN, REDIS_URL);
}

// Queue event handlers
const setupQueueEvents = (queue: Queue.Queue, queueName: string) => {
  queue.on('error', (error) => {
    // Only log Redis connection errors in non-test environments
    if (!isTestEnvironment || !error.message.includes('ECONNREFUSED')) {
      logger.error({ error, queueName }, 'Queue error');
    }
  });

  queue.on('failed', (job, error) => {
    logger.error({ 
      jobId: job.id, 
      error: error.message, 
      queueName,
      data: job.data 
    }, 'Job failed');
  });

  queue.on('completed', (job) => {
    logger.info({ 
      jobId: job.id, 
      queueName,
      duration: Date.now() - job.timestamp 
    }, 'Job completed');
  });

  queue.on('stalled', (job) => {
    logger.warn({ 
      jobId: job.id, 
      queueName 
    }, 'Job stalled');
  });
};

// Setup event handlers for all queues
setupQueueEvents(inventoryQueue, QUEUE_NAMES.INVENTORY_PROCESSING);
setupQueueEvents(vendorSyncQueue, QUEUE_NAMES.VENDOR_SYNC);
setupQueueEvents(securityScanQueue, QUEUE_NAMES.SECURITY_SCAN);
setupQueueEvents(patchManagementQueue, QUEUE_NAMES.PATCH_MANAGEMENT);
setupQueueEvents(autofixQueue, QUEUE_NAMES.AUTOFIX);
setupQueueEvents(hardenQueue, QUEUE_NAMES.HARDEN);
setupQueueEvents(scanQueue, QUEUE_NAMES.SCAN);

// Queue options
export const queueOptions = {
  // Default options for all queues
  defaultJobOptions: {
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 50,      // Keep last 50 failed jobs
    attempts: 3,           // Retry failed jobs 3 times
    backoff: {
      type: 'exponential',
      delay: 2000,         // Start with 2 second delay
    },
  },
  // Specific options for different job types
  inventory: {
    concurrency: 2,        // Process 2 inventory jobs concurrently
    timeout: 300000,       // 5 minutes timeout
  },
  vendorSync: {
    concurrency: 1,        // Process 1 vendor sync at a time
    timeout: 600000,       // 10 minutes timeout
  },
  securityScan: {
    concurrency: 3,        // Process 3 security scans concurrently
    timeout: 900000,       // 15 minutes timeout
  },
  patchManagement: {
    concurrency: 2,        // Process 2 patch jobs concurrently
    timeout: 600000,       // 10 minutes timeout
  },
  autofix: {
    concurrency: 1,        // Process 1 autofix at a time (safety)
    timeout: 300000,       // 5 minutes timeout
  },
  harden: {
    concurrency: 2,        // Process 2 hardening jobs concurrently
    timeout: 900000,       // 15 minutes timeout
  },
  scan: {
    concurrency: 3,        // Process 3 scan jobs concurrently
    timeout: 1200000,      // 20 minutes timeout
  },
};

// Graceful shutdown function
export const gracefulShutdown = async () => {
  logger.info('Shutting down job queues...');
  
  const queues = [
    inventoryQueue,
    vendorSyncQueue,
    securityScanQueue,
    patchManagementQueue,
    autofixQueue,
    hardenQueue,
    scanQueue,
  ];

  await Promise.all(queues.map(queue => queue.close()));
  logger.info('All job queues closed');
};

// Export all queues for easy access
export const queues = {
  inventory: inventoryQueue,
  vendorSync: vendorSyncQueue,
  securityScan: securityScanQueue,
  patchManagement: patchManagementQueue,
  autofix: autofixQueue,
  harden: hardenQueue,
  scan: scanQueue,
};

// Export individual queues
export {
  inventoryQueue,
  vendorSyncQueue,
  securityScanQueue,
  patchManagementQueue,
  autofixQueue,
  hardenQueue,
  scanQueue,
}; 