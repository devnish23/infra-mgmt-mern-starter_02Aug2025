import express from 'express';
import { z } from 'zod';
import { validateRequest } from '../lib/validation';
import { authenticate, requireMinRole, AuthenticatedRequest } from '../lib/auth';
import { logger } from '../lib/logger';
import { HardenRun } from '../models';
import { addHardenJob, getJobStatus } from '../jobs/worker';

const hardeningRouter = express.Router();

// Validation schemas
const hardenRequestSchema = z.object({
  targets: z.array(z.string()).min(1, 'At least one target is required'),
  options: z.record(z.any()).optional()
});

const hardenQuerySchema = z.object({
  status: z.enum(['running', 'completed', 'failed']).optional(),
  limit: z.string().transform(val => parseInt(val, 10)).optional(),
  offset: z.string().transform(val => parseInt(val, 10)).optional()
});

// POST /api/hardening/run
hardeningRouter.post('/run',
  authenticate,
  requireMinRole('maintainer'),
  validateRequest(hardenRequestSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { targets, options = {} } = req.body;
      const userId = req.user?.userId;

      const job = await addHardenJob({
        targets,
        options,
        userId,
        requestId: req.requestId
      });

      logger.info({ 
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
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/hardening/runs
hardeningRouter.get('/runs',
  authenticate,
  requireMinRole('viewer'),
  validateRequest(hardenQuerySchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { status, limit = 50, offset = 0 } = req.query;

      const query: any = {};
      if (status) {
        query.status = status;
      }

      const runs = await HardenRun.find(query)
        .sort({ startedAt: -1 })
        .limit(limit)
        .skip(offset);

      const total = await HardenRun.countDocuments(query);

      res.json({
        runs,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/hardening/runs/:id
hardeningRouter.get('/runs/:id',
  authenticate,
  requireMinRole('viewer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const run = await HardenRun.findById(req.params.id);

      if (!run) {
        return res.status(404).json({ error: 'Hardening run not found' });
      }

      res.json(run);
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/hardening/runs/:id/remediate
hardeningRouter.post('/runs/:id/remediate',
  authenticate,
  requireMinRole('maintainer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const run = await HardenRun.findById(req.params.id);

      if (!run) {
        return res.status(404).json({ error: 'Hardening run not found' });
      }

      if (run.status !== 'completed') {
        return res.status(400).json({ error: 'Can only remediate completed runs' });
      }

      // For now, just return success
      // In a real implementation, you would trigger remediation
      logger.info({ 
        runId: run._id, 
        requestId: req.requestId 
      }, 'Remediation requested for hardening run');

      res.json({ 
        message: 'Remediation job submitted successfully',
        runId: run._id
      });
    } catch (error) {
      next(error);
    }
  }
);

export default hardeningRouter; 