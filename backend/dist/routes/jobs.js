"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const zod_1 = require("zod");
const validation_1 = require("../lib/validation");
const auth_1 = require("../lib/auth");
const logger_1 = require("../lib/logger");
const worker_1 = require("../jobs/worker");
const jobsRouter = express_1.default.Router();
const vendorSyncSchema = zod_1.z.object({
    vendorKey: zod_1.z.string().min(1, 'Vendor key is required')
});
const patchManagementSchema = zod_1.z.object({
    applicationIds: zod_1.z.array(zod_1.z.string()).optional(),
    autoApply: zod_1.z.boolean().optional()
});
const autofixSchema = zod_1.z.object({
    targetType: zod_1.z.enum(['vulnerability', 'compliance']),
    targets: zod_1.z.array(zod_1.z.string()).min(1, 'At least one target is required'),
    options: zod_1.z.record(zod_1.z.any()).optional()
});
jobsRouter.post('/inventory', auth_1.authenticate, (0, auth_1.requireMinRole)('operator'), async (req, res, next) => {
    try {
        const { hostname, os, apps } = req.body;
        const userId = req.user?._id?.toString();
        const job = await (0, worker_1.addInventoryJob)({
            hostname,
            os,
            apps,
            userId,
            requestId: req.requestId
        });
        logger_1.logger.info({
            jobId: job.id,
            hostname,
            userId,
            requestId: req.requestId
        }, 'Inventory job submitted');
        res.status(202).json({
            message: 'Inventory job submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
jobsRouter.post('/vendor-sync', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), (0, validation_1.validateRequest)(vendorSyncSchema), async (req, res, next) => {
    try {
        const { vendorKey } = req.body;
        const userId = req.user?._id?.toString();
        const job = await (0, worker_1.addVendorSyncJob)({
            vendorKey,
            userId,
            requestId: req.requestId
        });
        logger_1.logger.info({
            jobId: job.id,
            vendorKey,
            userId,
            requestId: req.requestId
        }, 'Vendor sync job submitted');
        res.status(202).json({
            message: 'Vendor sync job submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
jobsRouter.post('/patch-management', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), (0, validation_1.validateRequest)(patchManagementSchema), async (req, res, next) => {
    try {
        const { applicationIds, autoApply = false } = req.body;
        const userId = req.user?._id?.toString();
        const job = await (0, worker_1.addPatchManagementJob)({
            applicationIds,
            autoApply,
            userId,
            requestId: req.requestId
        });
        logger_1.logger.info({
            jobId: job.id,
            applicationCount: applicationIds?.length || 0,
            autoApply,
            userId,
            requestId: req.requestId
        }, 'Patch management job submitted');
        res.status(202).json({
            message: 'Patch management job submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
jobsRouter.post('/autofix', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), (0, validation_1.validateRequest)(autofixSchema), async (req, res, next) => {
    try {
        const { targetType, targets, options = {} } = req.body;
        const userId = req.user?._id?.toString();
        const job = await (0, worker_1.addAutofixJob)({
            targetType,
            targets,
            options,
            userId,
            requestId: req.requestId
        });
        logger_1.logger.info({
            jobId: job.id,
            targetType,
            targetCount: targets.length,
            userId,
            requestId: req.requestId
        }, 'Autofix job submitted');
        res.status(202).json({
            message: 'Autofix job submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
jobsRouter.get('/status/:queueName/:jobId', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const { queueName, jobId } = req.params;
        if (!jobId) {
            return res.status(400).json({ error: 'Job ID is required' });
        }
        const status = await (0, worker_1.getJobStatus)(jobId, queueName);
        if (!status) {
            return res.status(404).json({ error: 'Job not found' });
        }
        res.json(status);
    }
    catch (error) {
        next(error);
    }
});
jobsRouter.get('/stats', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const stats = await (0, worker_1.getQueueStats)();
        res.json(stats);
    }
    catch (error) {
        next(error);
    }
});
jobsRouter.post('/cleanup', auth_1.authenticate, (0, auth_1.requireMinRole)('admin'), async (req, res, next) => {
    try {
        await (0, worker_1.cleanupJobs)();
        logger_1.logger.info({
            userId: req.user?._id,
            requestId: req.requestId
        }, 'Job cleanup completed');
        res.json({ message: 'Job cleanup completed successfully' });
    }
    catch (error) {
        next(error);
    }
});
exports.default = jobsRouter;
//# sourceMappingURL=jobs.js.map