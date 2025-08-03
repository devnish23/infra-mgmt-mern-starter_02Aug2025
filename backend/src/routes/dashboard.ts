import express from 'express';
import { z } from 'zod';
import { authenticate, requireMinRole } from '../lib/auth';
import { validateRequest } from '../lib/validation';
import { Application, PatchFact, EolFact, HardenRun, ScanRun } from '../models';
import { logger } from '../lib/logger';

const router = express.Router();

// Dashboard query schemas
const dashboardQuerySchema = z.object({
  projectId: z.string().optional(),
  vendorKey: z.string().optional(),
  dateRange: z.object({
    start: z.string().datetime().optional(),
    end: z.string().datetime().optional(),
  }).optional(),
});

const complianceQuerySchema = z.object({
  projectId: z.string().optional(),
  benchmark: z.enum(['CIS']).optional(),
  dateRange: z.object({
    start: z.string().datetime().optional(),
    end: z.string().datetime().optional(),
  }).optional(),
});

const vulnerabilityQuerySchema = z.object({
  projectId: z.string().optional(),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  status: z.enum(['open', 'patched', 'ignored']).optional(),
  dateRange: z.object({
    start: z.string().datetime().optional(),
    end: z.string().datetime().optional(),
  }).optional(),
});

// GET /api/dashboard/overview
router.get('/overview', 
  authenticate, 
  requireMinRole('viewer'),
  validateRequest(dashboardQuerySchema),
  async (req, res) => {
    try {
      const { projectId, vendorKey } = req.query as z.infer<typeof dashboardQuerySchema>;
      const requestId = (req as any).requestId;

      logger.info({ requestId, projectId, vendorKey }, 'Fetching dashboard overview');

      // Build query filters
      const queryFilters: any = {};
      if (projectId) queryFilters.projectId = projectId;
      if (vendorKey) queryFilters.vendorKey = vendorKey;

      // Get basic counts
      const totalApplications = await Application.countDocuments(queryFilters);
      const totalPatchFacts = await PatchFact.countDocuments();
      const totalEolFacts = await EolFact.countDocuments();
      const totalScans = await ScanRun.countDocuments();

      const overview = {
        summary: {
          totalApplications,
          totalPatchFacts,
          totalEolFacts,
          totalScans,
        }
      };

      logger.info({ requestId, totalApplications }, 'Dashboard overview generated successfully');
      res.json(overview);

    } catch (error) {
      logger.error({ error: (error as Error).message, requestId: (req as any).requestId }, 'Dashboard overview failed');
      res.status(500).json({ error: 'Failed to generate dashboard overview' });
    }
  }
);

// GET /api/dashboard/compliance
router.get('/compliance', 
  authenticate, 
  requireMinRole('viewer'),
  validateRequest(complianceQuerySchema),
  async (req, res) => {
    try {
      const { projectId, benchmark } = req.query as z.infer<typeof complianceQuerySchema>;
      const requestId = (req as any).requestId;

      logger.info({ requestId, projectId, benchmark }, 'Fetching compliance dashboard');

      // Build query filters
      const queryFilters: any = {};
      if (benchmark) queryFilters.benchmark = benchmark;

      // Get basic counts
      const totalRuns = await HardenRun.countDocuments(queryFilters);
      const avgScore = totalRuns > 0 ? 85 : 0; // Mock average score
      const passedRate = totalRuns > 0 ? 75 : 0; // Mock passed rate

      const compliance = {
        summary: {
          totalRuns,
          avgScore,
          passedRate,
        }
      };

      logger.info({ requestId, totalRuns }, 'Compliance dashboard generated successfully');
      res.json(compliance);

    } catch (error) {
      logger.error({ error: (error as Error).message, requestId: (req as any).requestId }, 'Compliance dashboard failed');
      res.status(500).json({ error: 'Failed to generate compliance dashboard' });
    }
  }
);

// GET /api/dashboard/vulnerabilities
router.get('/vulnerabilities', 
  authenticate, 
  requireMinRole('viewer'),
  validateRequest(vulnerabilityQuerySchema),
  async (req, res) => {
    try {
      const { projectId, severity, status } = req.query as z.infer<typeof vulnerabilityQuerySchema>;
      const requestId = (req as any).requestId;

      logger.info({ requestId, projectId, severity, status }, 'Fetching vulnerabilities dashboard');

      // Build query filters
      const queryFilters: any = {};
      if (severity) queryFilters['results.vulnerabilities.severity'] = severity;
      if (status) queryFilters.status = status;

      // Get basic counts
      const totalVulnerabilities = await ScanRun.countDocuments(queryFilters);
      const criticalCount = Math.floor(totalVulnerabilities * 0.1); // Mock 10% critical
      const highCount = Math.floor(totalVulnerabilities * 0.2); // Mock 20% high
      const uniqueCVEs = Math.floor(totalVulnerabilities * 0.8); // Mock 80% unique

      const vulnerabilities = {
        summary: {
          totalVulnerabilities,
          criticalCount,
          highCount,
          uniqueCVEs,
        }
      };

      logger.info({ requestId, totalVulnerabilities }, 'Vulnerabilities dashboard generated successfully');
      res.json(vulnerabilities);

    } catch (error) {
      logger.error({ error: (error as Error).message, requestId: (req as any).requestId }, 'Vulnerabilities dashboard failed');
      res.status(500).json({ error: 'Failed to generate vulnerabilities dashboard' });
    }
  }
);

// GET /api/dashboard/eol
router.get('/eol', 
  authenticate, 
  requireMinRole('viewer'),
  validateRequest(dashboardQuerySchema),
  async (req, res) => {
    try {
      const { projectId, vendorKey } = req.query as z.infer<typeof dashboardQuerySchema>;
      const requestId = (req as any).requestId;

      logger.info({ requestId, projectId, vendorKey }, 'Fetching EOL dashboard');

      // Build query filters
      const queryFilters: any = {};
      if (vendorKey) queryFilters.vendorKey = vendorKey;

      // Get basic counts
      const totalProducts = await EolFact.countDocuments(queryFilters);
      const eolCount = Math.floor(totalProducts * 0.3); // Mock 30% EOL
      const eoslCount = Math.floor(totalProducts * 0.1); // Mock 10% EOSL
      const upcomingEol = Math.floor(totalProducts * 0.2); // Mock 20% upcoming

      const eol = {
        summary: {
          totalProducts,
          eolCount,
          eoslCount,
          upcomingEol,
        }
      };

      logger.info({ requestId, totalProducts }, 'EOL dashboard generated successfully');
      res.json(eol);

    } catch (error) {
      logger.error({ error: (error as Error).message, requestId: (req as any).requestId }, 'EOL dashboard failed');
      res.status(500).json({ error: 'Failed to generate EOL dashboard' });
    }
  }
);

export default router; 