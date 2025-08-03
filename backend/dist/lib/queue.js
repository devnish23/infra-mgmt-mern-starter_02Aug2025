"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanQueue = exports.hardenQueue = exports.autofixQueue = exports.patchManagementQueue = exports.securityScanQueue = exports.vendorSyncQueue = exports.inventoryQueue = exports.queues = exports.gracefulShutdown = exports.queueOptions = exports.QUEUE_NAMES = void 0;
const bull_1 = __importDefault(require("bull"));
const logger_1 = require("./logger");
const REDIS_URL = process.env['REDIS_URL'] || 'redis://localhost:6379';
const isTestEnvironment = process.env['NODE_ENV'] === 'test';
const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
exports.QUEUE_NAMES = {
    INVENTORY_PROCESSING: 'inventory-processing',
    VENDOR_SYNC: 'vendor-sync',
    SECURITY_SCAN: 'security-scan',
    PATCH_MANAGEMENT: 'patch-management',
    AUTOFIX: 'autofix',
    HARDEN: 'harden',
    SCAN: 'scan',
};
let inventoryQueue;
let vendorSyncQueue;
let securityScanQueue;
let patchManagementQueue;
let autofixQueue;
let hardenQueue;
let scanQueue;
if (shouldUseMockQueue) {
    exports.inventoryQueue = inventoryQueue = new bull_1.default(exports.QUEUE_NAMES.INVENTORY_PROCESSING, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
    exports.vendorSyncQueue = vendorSyncQueue = new bull_1.default(exports.QUEUE_NAMES.VENDOR_SYNC, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
    exports.securityScanQueue = securityScanQueue = new bull_1.default(exports.QUEUE_NAMES.SECURITY_SCAN, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
    exports.patchManagementQueue = patchManagementQueue = new bull_1.default(exports.QUEUE_NAMES.PATCH_MANAGEMENT, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
    exports.autofixQueue = autofixQueue = new bull_1.default(exports.QUEUE_NAMES.AUTOFIX, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
    exports.hardenQueue = hardenQueue = new bull_1.default(exports.QUEUE_NAMES.HARDEN, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
    exports.scanQueue = scanQueue = new bull_1.default(exports.QUEUE_NAMES.SCAN, 'redis://localhost:6379', {
        redis: {
            port: 6379,
            host: 'localhost',
            maxRetriesPerRequest: null,
        },
    });
}
else {
    exports.inventoryQueue = inventoryQueue = new bull_1.default(exports.QUEUE_NAMES.INVENTORY_PROCESSING, REDIS_URL);
    exports.vendorSyncQueue = vendorSyncQueue = new bull_1.default(exports.QUEUE_NAMES.VENDOR_SYNC, REDIS_URL);
    exports.securityScanQueue = securityScanQueue = new bull_1.default(exports.QUEUE_NAMES.SECURITY_SCAN, REDIS_URL);
    exports.patchManagementQueue = patchManagementQueue = new bull_1.default(exports.QUEUE_NAMES.PATCH_MANAGEMENT, REDIS_URL);
    exports.autofixQueue = autofixQueue = new bull_1.default(exports.QUEUE_NAMES.AUTOFIX, REDIS_URL);
    exports.hardenQueue = hardenQueue = new bull_1.default(exports.QUEUE_NAMES.HARDEN, REDIS_URL);
    exports.scanQueue = scanQueue = new bull_1.default(exports.QUEUE_NAMES.SCAN, REDIS_URL);
}
const setupQueueEvents = (queue, queueName) => {
    queue.on('error', (error) => {
        if (!isTestEnvironment || !error.message.includes('ECONNREFUSED')) {
            logger_1.logger.error({ error, queueName }, 'Queue error');
        }
    });
    queue.on('failed', (job, error) => {
        logger_1.logger.error({
            jobId: job.id,
            error: error.message,
            queueName,
            data: job.data
        }, 'Job failed');
    });
    queue.on('completed', (job) => {
        logger_1.logger.info({
            jobId: job.id,
            queueName,
            duration: Date.now() - job.timestamp
        }, 'Job completed');
    });
    queue.on('stalled', (job) => {
        logger_1.logger.warn({
            jobId: job.id,
            queueName
        }, 'Job stalled');
    });
};
setupQueueEvents(inventoryQueue, exports.QUEUE_NAMES.INVENTORY_PROCESSING);
setupQueueEvents(vendorSyncQueue, exports.QUEUE_NAMES.VENDOR_SYNC);
setupQueueEvents(securityScanQueue, exports.QUEUE_NAMES.SECURITY_SCAN);
setupQueueEvents(patchManagementQueue, exports.QUEUE_NAMES.PATCH_MANAGEMENT);
setupQueueEvents(autofixQueue, exports.QUEUE_NAMES.AUTOFIX);
setupQueueEvents(hardenQueue, exports.QUEUE_NAMES.HARDEN);
setupQueueEvents(scanQueue, exports.QUEUE_NAMES.SCAN);
exports.queueOptions = {
    defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 2000,
        },
    },
    inventory: {
        concurrency: 2,
        timeout: 300000,
    },
    vendorSync: {
        concurrency: 1,
        timeout: 600000,
    },
    securityScan: {
        concurrency: 3,
        timeout: 900000,
    },
    patchManagement: {
        concurrency: 2,
        timeout: 600000,
    },
    autofix: {
        concurrency: 1,
        timeout: 300000,
    },
    harden: {
        concurrency: 2,
        timeout: 900000,
    },
    scan: {
        concurrency: 3,
        timeout: 1200000,
    },
};
const gracefulShutdown = async () => {
    logger_1.logger.info('Shutting down job queues...');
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
    logger_1.logger.info('All job queues closed');
};
exports.gracefulShutdown = gracefulShutdown;
exports.queues = {
    inventory: inventoryQueue,
    vendorSync: vendorSyncQueue,
    securityScan: securityScanQueue,
    patchManagement: patchManagementQueue,
    autofix: autofixQueue,
    harden: hardenQueue,
    scan: scanQueue,
};
//# sourceMappingURL=queue.js.map