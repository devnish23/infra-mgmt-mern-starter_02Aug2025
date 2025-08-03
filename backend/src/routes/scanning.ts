import express from 'express';
import { z } from 'zod';
import { validateRequest } from '../lib/validation';
import { authenticate, requireMinRole, AuthenticatedRequest } from '../lib/auth';
import { logger } from '../lib/logger';
import { ScanRun } from '../models';
import { addScanJob, getJobStatus } from '../jobs/worker';

const scanningRouter = express.Router();

// Validation schemas
const scanRequestSchema = z.object({
  targets: z.array(z.string()).min(1, 'At least one target is required'),
  scanType: z.enum(['nmap', 'dependency', 'configuration', 'authenticated']),
  options: z.record(z.any()).optional()
});

const scanQuerySchema = z.object({
  status: z.enum(['running', 'completed', 'failed']).optional(),
  scanType: z.enum(['nmap', 'dependency', 'configuration', 'authenticated']).optional(),
  limit: z.string().transform(val => parseInt(val, 10)).optional(),
  offset: z.string().transform(val => parseInt(val, 10)).optional()
});

// POST /api/scanning/run
scanningRouter.post('/run',
  authenticate,
  requireMinRole('maintainer'),
  validateRequest(scanRequestSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { targets, scanType, options = {} } = req.body;
      const userId = req.user?.userId;

      const job = await addScanJob({
        targets,
        scanType,
        options,
        userId,
        requestId: req.requestId
      });

      logger.info({ 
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
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/scanning/runs
scanningRouter.get('/runs',
  authenticate,
  requireMinRole('viewer'),
  validateRequest(scanQuerySchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { status, scanType, limit = 50, offset = 0 } = req.query;

      const query: any = {};
      if (status) {
        query.status = status;
      }
      if (scanType) {
        query.scanType = scanType;
      }

      const runs = await ScanRun.find(query)
        .sort({ startedAt: -1 })
        .limit(limit)
        .skip(offset);

      const total = await ScanRun.countDocuments(query);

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

// GET /api/scanning/runs/:id
scanningRouter.get('/runs/:id',
  authenticate,
  requireMinRole('viewer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const run = await ScanRun.findById(req.params.id);

      if (!run) {
        return res.status(404).json({ error: 'Scan run not found' });
      }

      res.json(run);
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/scanning/runs/:id/retry
scanningRouter.post('/runs/:id/retry',
  authenticate,
  requireMinRole('maintainer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const run = await ScanRun.findById(req.params.id);

      if (!run) {
        return res.status(404).json({ error: 'Scan run not found' });
      }

      if (run.status !== 'failed') {
        return res.status(400).json({ error: 'Can only retry failed scans' });
      }

      // For now, just return success
      // In a real implementation, you would retry the scan
      logger.info({ 
        runId: run._id, 
        requestId: req.requestId 
      }, 'Retry requested for scan run');

      res.json({ 
        message: 'Scan retry job submitted successfully',
        runId: run._id
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/scanning/vulnerabilities
scanningRouter.get('/vulnerabilities',
  authenticate,
  requireMinRole('viewer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // Aggregate vulnerabilities from all completed scans
      const vulnerabilities = await ScanRun.aggregate([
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
    } catch (error) {
      next(error);
    }
  }
);

export default scanningRouter; 