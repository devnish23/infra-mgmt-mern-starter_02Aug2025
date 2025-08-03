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
const hardeningRouter = express_1.default.Router();
const hardenRequestSchema = zod_1.z.object({
    targets: zod_1.z.array(zod_1.z.string()).min(1, 'At least one target is required'),
    options: zod_1.z.record(zod_1.z.any()).optional()
});
const hardenQuerySchema = zod_1.z.object({
    status: zod_1.z.enum(['running', 'completed', 'failed']).optional(),
    limit: zod_1.z.string().transform(val => parseInt(val, 10)).optional(),
    offset: zod_1.z.string().transform(val => parseInt(val, 10)).optional()
});
hardeningRouter.post('/run', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), (0, validation_1.validateRequest)(hardenRequestSchema), async (req, res, next) => {
    try {
        const { targets, options = {} } = req.body;
        const userId = req.user?.userId;
        const job = await (0, worker_1.addHardenJob)({
            targets,
            options,
            userId,
            requestId: req.requestId
        });
        logger_1.logger.info({
            jobId: job.id,
            targets,
            userId,
            requestId: req.requestId
        }, 'Hardening job submitted');
        res.status(202).json({
            message: 'Hardening job submitted successfully',
            jobId: job.id,
            status: 'queued'
        });
    }
    catch (error) {
        next(error);
    }
});
hardeningRouter.get('/runs', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), (0, validation_1.validateRequest)(hardenQuerySchema, 'query'), async (req, res, next) => {
    try {
        const { status, limit = 50, offset = 0 } = req.query;
        const query = {};
        if (status) {
            query.status = status;
        }
        const runs = await models_1.HardenRun.find(query)
            .sort({ startedAt: -1 })
            .limit(limit)
            .skip(offset);
        const total = await models_1.HardenRun.countDocuments(query);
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
hardeningRouter.get('/runs/:id', auth_1.authenticate, (0, auth_1.requireMinRole)('viewer'), async (req, res, next) => {
    try {
        const run = await models_1.HardenRun.findById(req.params.id);
        if (!run) {
            return res.status(404).json({ error: 'Hardening run not found' });
        }
        res.json(run);
    }
    catch (error) {
        next(error);
    }
});
hardeningRouter.post('/runs/:id/remediate', auth_1.authenticate, (0, auth_1.requireMinRole)('maintainer'), async (req, res, next) => {
    try {
        const run = await models_1.HardenRun.findById(req.params.id);
        if (!run) {
            return res.status(404).json({ error: 'Hardening run not found' });
        }
        if (run.status !== 'completed') {
            return res.status(400).json({ error: 'Can only remediate completed runs' });
        }
        logger_1.logger.info({
            runId: run._id,
            requestId: req.requestId
        }, 'Remediation requested for hardening run');
        res.json({
            message: 'Remediation job submitted successfully',
            runId: run._id
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = hardeningRouter;
//# sourceMappingURL=hardening.js.map