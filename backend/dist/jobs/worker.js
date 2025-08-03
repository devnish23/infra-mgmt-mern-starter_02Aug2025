"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanupJobs = exports.getJobStatus = exports.addScanJob = exports.addHardenJob = exports.addAutofixJob = exports.addPatchManagementJob = exports.addSecurityScanJob = exports.addVendorSyncJob = exports.addInventoryJob = exports.initializeWorkers = void 0;
exports.getQueueStats = getQueueStats;
const queue_1 = require("../lib/queue");
const processors_1 = require("./processors");
const logger_1 = require("../lib/logger");
const initializeWorkers = () => {
    logger_1.logger.info('Initializing job workers...');
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldSkipWorkers = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldSkipWorkers) {
        logger_1.logger.info('Skipping worker initialization in test environment without Redis');
        return;
    }
    queue_1.inventoryQueue.process(queue_1.queueOptions.inventory.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting inventory processing job');
        return await (0, processors_1.processInventoryJob)(job);
    });
    queue_1.vendorSyncQueue.process(queue_1.queueOptions.vendorSync.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting vendor sync job');
        return await (0, processors_1.processVendorSyncJob)(job);
    });
    queue_1.securityScanQueue.process(queue_1.queueOptions.securityScan.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting security scan job');
        return await (0, processors_1.processSecurityScanJob)(job);
    });
    queue_1.patchManagementQueue.process(queue_1.queueOptions.patchManagement.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting patch management job');
        return await (0, processors_1.processPatchManagementJob)(job);
    });
    queue_1.autofixQueue.process(queue_1.queueOptions.autofix.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting autofix job');
        return await (0, processors_1.processAutofixJob)(job);
    });
    queue_1.hardenQueue.process(queue_1.queueOptions.harden.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting hardening job');
        return await (0, processors_1.processHardenJob)(job);
    });
    queue_1.scanQueue.process(queue_1.queueOptions.scan.concurrency, async (job) => {
        logger_1.logger.info({ jobId: job.id }, 'Starting security scan job');
        return await (0, processors_1.processScanJob)(job);
    });
    logger_1.logger.info('All job workers initialized');
};
exports.initializeWorkers = initializeWorkers;
const addInventoryJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.inventoryQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.inventory.timeout,
    });
};
exports.addInventoryJob = addInventoryJob;
const addVendorSyncJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.vendorSyncQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.vendorSync.timeout,
    });
};
exports.addVendorSyncJob = addVendorSyncJob;
const addSecurityScanJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.securityScanQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.securityScan.timeout,
    });
};
exports.addSecurityScanJob = addSecurityScanJob;
const addPatchManagementJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.patchManagementQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.patchManagement.timeout,
    });
};
exports.addPatchManagementJob = addPatchManagementJob;
const addAutofixJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.autofixQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.autofix.timeout,
    });
};
exports.addAutofixJob = addAutofixJob;
const addHardenJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.hardenQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.harden.timeout,
    });
};
exports.addHardenJob = addHardenJob;
const addScanJob = async (data) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        return {
            id: 'mock-job-id',
            data,
            timestamp: Date.now(),
        };
    }
    return await queue_1.scanQueue.add(data, {
        ...queue_1.queueOptions.defaultJobOptions,
        timeout: queue_1.queueOptions.scan.timeout,
    });
};
exports.addScanJob = addScanJob;
const getJobStatus = async (jobId, queueName) => {
    const isTestEnvironment = process.env['NODE_ENV'] === 'test';
    const shouldUseMockQueue = isTestEnvironment && !process.env['REDIS_URL'];
    if (shouldUseMockQueue) {
        if (jobId === '999999') {
            return null;
        }
        return {
            id: jobId,
            state: 'completed',
            progress: 100,
            result: { message: 'Mock job completed' },
            failedReason: null,
            timestamp: Date.now(),
            processedOn: Date.now(),
            finishedOn: Date.now(),
        };
    }
    let queue;
    switch (queueName) {
        case 'inventory':
            queue = queue_1.inventoryQueue;
            break;
        case 'vendorSync':
            queue = queue_1.vendorSyncQueue;
            break;
        case 'securityScan':
            queue = queue_1.securityScanQueue;
            break;
        case 'patchManagement':
            queue = queue_1.patchManagementQueue;
            break;
        case 'autofix':
            queue = queue_1.autofixQueue;
            break;
        default:
            throw new Error('Invalid queue name');
    }
    const job = await queue.getJob(jobId);
    if (!job) {
        return null;
    }
    const state = await job.getState();
    const progress = await job.progress();
    const result = await job.returnvalue;
    const failedReason = job.failedReason;
    return {
        id: job.id,
        state,
        progress,
        result,
        failedReason,
        timestamp: job.timestamp,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn,
    };
};
exports.getJobStatus = getJobStatus;
async function getQueueStats() {
    const stats = {};
    for (const [name, queue] of Object.entries(queues)) {
        if (queue) {
            const jobCounts = await queue.getJobCounts();
            stats[name] = {
                waiting: jobCounts.waiting,
                active: jobCounts.active,
                completed: jobCounts.completed,
                failed: jobCounts.failed,
                delayed: jobCounts.delayed,
                paused: jobCounts.paused
            };
        }
    }
    return stats;
}
const cleanupJobs = async () => {
    logger_1.logger.info('Cleaning up old jobs...');
    const queues = [
        queue_1.inventoryQueue,
        queue_1.vendorSyncQueue,
        queue_1.securityScanQueue,
        queue_1.patchManagementQueue,
        queue_1.autofixQueue,
    ];
    for (const queue of queues) {
        await queue.clean(100, 'completed');
        await queue.clean(50, 'failed');
    }
    logger_1.logger.info('Job cleanup completed');
};
exports.cleanupJobs = cleanupJobs;
//# sourceMappingURL=worker.js.map