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
const ingestRouter = express_1.default.Router();
const offlineIngestSchema = zod_1.z.object({
    hostname: zod_1.z.string().min(1, 'Hostname is required'),
    os: zod_1.z.string().min(1, 'OS is required'),
    apps: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string().min(1, 'App name is required'),
        version: zod_1.z.string().min(1, 'App version is required'),
        vendor: zod_1.z.string().optional()
    })).min(1, 'At least one application is required')
});
ingestRouter.post('/offline', auth_1.authenticate, (0, auth_1.requireMinRole)('operator'), (0, validation_1.validateRequest)(offlineIngestSchema), async (req, res, next) => {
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
            appCount: apps.length,
            userId,
            requestId: req.requestId
        }, 'Offline ingest job submitted');
        res.status(202).json({
            message: 'Offline ingest submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = ingestRouter;
//# sourceMappingURL=ingest.js.map