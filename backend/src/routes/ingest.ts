import express from 'express';
import { z } from 'zod';
import { validateRequest } from '../lib/validation';
import { authenticate, requireMinRole, AuthenticatedRequest } from '../lib/auth';
import { logger } from '../lib/logger';
import { addInventoryJob } from '../jobs/worker';

const ingestRouter = express.Router();

// Validation schema for offline ingest
const offlineIngestSchema = z.object({
  hostname: z.string().min(1, 'Hostname is required'),
  os: z.string().min(1, 'OS is required'),
  apps: z.array(z.object({
    name: z.string().min(1, 'App name is required'),
    version: z.string().min(1, 'App version is required'),
    vendor: z.string().optional()
  })).min(1, 'At least one application is required')
});

// POST /api/ingest/offline
ingestRouter.post('/offline',
  authenticate,
  requireMinRole('operator'),
  validateRequest(offlineIngestSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { hostname, os, apps } = req.body;
      const userId = req.user?._id?.toString();

      // Submit inventory processing job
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
        appCount: apps.length, 
        userId, 
        requestId: req.requestId 
      }, 'Offline ingest job submitted');

      res.status(202).json({
        message: 'Offline ingest submitted successfully',
        jobId: job.id,
        status: 'queued'
      });
    } catch (error) {
      next(error);
    }
  }
);

export default ingestRouter; 