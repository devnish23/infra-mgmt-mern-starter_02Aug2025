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
const models_1 = require("../models");
const worker_1 = require("../jobs/worker");
const scanningRouter = express_1.default.Router();
const scanRequestSchema = zod_1.z.object({
    targets: zod_1.z.array(zod_1.z.string()).min(1, 'At least one target is required'),
    scanType: zod_1.z.enum(['nmap', 'dependency', 'configuration', 'authenticated']),
    options: zod_1.z.record(zod_1.z.any()).optional()
});
const scanQuerySchema = zod_1.z.object({
    status: zod_1.z.enum(['running', 'completed', 'failed']).optional(),
    scanType: zod_1.z.enum(['nmap', 'dependency', 'configuration', 'authenticated']).optional(),
    limit: zod_1.z.string().transform(val => parseInt(val, 10)).optional(),
    offset: zod_1.z.string().transform(val => parseInt(val, 10)).optional()
});
scanningRouter.post('/run', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), (0, validation_1.validateRequest)(scanRequestSchema), async (req, res, next) => {
    try {
        const { targets, scanType, options = {} } = req.body;
        const userId = req.user?.userId;
        const job = await (0, worker_1.addScanJob)({
            targets,
            scanType,
            options,
            userId,
            requestId: req.requestId
        });
        logger_1.logger.info({
            jobId: job.id,
            targets,
            scanType,
            userId,
            requestId: req.requestId
        }, 'Security scan job submitted');
        res.status(202).json({
            message: 'Security scan job submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
scanningRouter.get('/runs', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), (0, validation_1.validateRequest)(scanQuerySchema, 'query'), async (req, res, next) => {
    try {
        const { status, scanType, limit = 50, offset = 0 } = req.query;
        const query = {};
        if (status) {
            query.status = status;
        }
        if (scanType) {
            query.scanType = scanType;
        }
        const runs = await models_1.ScanRun.find(query)
            .sort({ startedAt: -1 })
            .limit(limit)
            .skip(offset);
        const total = await models_1.ScanRun.countDocuments(query);
        res.json({
            runs,
            pagination: {
                total,
                limit,
                offset,
                hasMore: offset + limit < total
            }
        });
    }
    catch (error) {
        next(error);
    }
});
scanningRouter.get('/runs/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const run = await models_1.ScanRun.findById(req.params.id);
        if (!run) {
            return res.status(404).json({ error: 'Scan run not found' });
        }
        res.json(run);
    }
    catch (error) {
        next(error);
    }
});
scanningRouter.post('/runs/:id/retry', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), async (req, res, next) => {
    try {
        const run = await models_1.ScanRun.findById(req.params.id);
        if (!run) {
            return res.status(404).json({ error: 'Scan run not found' });
        }
        if (run.status !== 'failed') {
            return res.status(400).json({ error: 'Can only retry failed scans' });
        }
        logger_1.logger.info({
            runId: run._id,
            requestId: req.requestId
        }, 'Retry requested for scan run');
        res.json({
            message: 'Scan retry job submitted successfully',
            runId: run._id
        });
    }
    catch (error) {
        next(error);
    }
});
scanningRouter.get('/vulnerabilities', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const vulnerabilities = await models_1.ScanRun.aggregate([
            { $match: { status: 'completed' } },
            { $unwind: '$results.vulnerabilities' },
            {
                $group: {
                    _id: '$results.vulnerabilities.id',
                    title: { $first: '$results.vulnerabilities.title' },
                    severity: { $first: '$results.vulnerabilities.severity' },
                    description: { $first: '$results.vulnerabilities.description' },
                    cve: { $first: '$results.vulnerabilities.cve' },
                    count: { $sum: 1 },
                    firstSeen: { $min: '$startedAt' },
                    lastSeen: { $max: '$completedAt' }
                }
            },
            { $sort: { severity: -1, count: -1 } }
        ]);
        res.json({
            vulnerabilities,
            total: vulnerabilities.length
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = scanningRouter;
//# sourceMappingURL=scanning.js.map