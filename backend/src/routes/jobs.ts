import express from 'express';
import { z } from 'zod';
import { validateRequest } from '../lib/validation';
import { authenticate, requireMinRole, AuthenticatedRequest } from '../lib/auth';
import { logger } from '../lib/logger';
import { 
  addInventoryJob, 
  addVendorSyncJob, 
  addPatchManagementJob, 
  addAutofixJob,
  getJobStatus,
  getQueueStats,
  cleanupJobs
} from '../jobs/worker';

const jobsRouter = express.Router();

// Validation schemas
const vendorSyncSchema = z.object({
  vendorKey: z.string().min(1, 'Vendor key is required')
});

const patchManagementSchema = z.object({
  applicationIds: z.array(z.string()).optional(),
  autoApply: z.boolean().optional()
});

const autofixSchema = z.object({
  targetType: z.enum(['vulnerability', 'compliance']),
  targets: z.array(z.string()).min(1, 'At least one target is required'),
  options: z.record(z.any()).optional()
});

// POST /api/jobs/inventory
jobsRouter.post('/inventory',
  authenticate,
  requireMinRole('operator'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { hostname, os, apps } = req.body;
      const userId = (req.user as any)?._id?.toString();

      const job = await addInventoryJob({
        hostname,
        os,
        apps,
        userId,
        requestId: req.requestId
      });

      logger.info({ 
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
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/jobs/vendor-sync
jobsRouter.post('/vendor-sync',
  authenticate,
  requireMinRole('maintainer'),
  validateRequest(vendorSyncSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { vendorKey } = req.body;
      const userId = (req.user as any)?._id?.toString();

      const job = await addVendorSyncJob({
        vendorKey,
        userId,
        requestId: req.requestId
      });

      logger.info({ 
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
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/jobs/patch-management
jobsRouter.post('/patch-management',
  authenticate,
  requireMinRole('maintainer'),
  validateRequest(patchManagementSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { applicationIds, autoApply = false } = req.body;
      const userId = (req.user as any)?._id?.toString();

      const job = await addPatchManagementJob({
        applicationIds,
        autoApply,
        userId,
        requestId: req.requestId
      });

      logger.info({ 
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
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/jobs/autofix
jobsRouter.post('/autofix',
  authenticate,
  requireMinRole('maintainer'),
  validateRequest(autofixSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { targetType, targets, options = {} } = req.body;
      const userId = (req.user as any)?._id?.toString();

      const job = await addAutofixJob({
        targetType,
        targets,
        options,
        userId,
        requestId: req.requestId
      });

      logger.info({ 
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
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/jobs/status/:queueName/:jobId
jobsRouter.get('/status/:queueName/:jobId',
  authenticate,
  requireMinRole('viewer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { queueName, jobId } = req.params;

      if (!jobId) {
        return res.status(400).json({ error: 'Job ID is required' });
      }

      const status = await getJobStatus(jobId, queueName);

      if (!status) {
        return res.status(404).json({ error: 'Job not found' });
      }

      res.json(status);
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/jobs/stats
jobsRouter.get('/stats',
  authenticate,
  requireMinRole('viewer'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const stats = await getQueueStats();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/jobs/cleanup
jobsRouter.post('/cleanup',
  authenticate,
  requireMinRole('admin'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      await cleanupJobs();
      
      logger.info({ 
        userId: (req.user as any)?._id, 
        requestId: req.requestId 
      }, 'Job cleanup completed');

      res.json({ message: 'Job cleanup completed successfully' });
    } catch (error) {
      next(error);
    }
  }
);

export default jobsRouter; 