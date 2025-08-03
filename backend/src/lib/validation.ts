import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './errors';

// Project schemas
export const ProjectCreateSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  ownerId: z.string().min(1, 'Owner ID is required'),
  tags: z.array(z.string()).optional().default([]),
});

export const ProjectUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  tags: z.array(z.string()).optional(),
});

// Application schemas
export const ApplicationCreateSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  vendorKey: z.enum(['redhat', 'vmware', 'veritas', 'trellix', 'tenable', 'solarwinds'], {
    errorMap: () => ({ message: 'Invalid vendor key' }),
  }),
  name: z.string().min(1, 'Application name is required'),
  product: z.string().min(1, 'Product is required'),
  version: z.string().min(1, 'Version is required'),
  env: z.enum(['prod', 'nonprod', 'lab']).default('nonprod'),
  notes: z.string().optional(),
});

export const ApplicationUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  product: z.string().min(1).optional(),
  version: z.string().min(1).optional(),
  env: z.enum(['prod', 'nonprod', 'lab']).optional(),
  notes: z.string().optional(),
});

// Offline inventory schema
export const OfflineInventoryAppSchema = z.object({
  vendorKey: z.enum(['redhat', 'vmware', 'veritas', 'trellix', 'tenable', 'solarwinds']),
  product: z.string().min(1),
  version: z.string().min(1),
  notes: z.string().optional(),
});

export const OfflineInventorySchema = z.object({
  hostname: z.string().min(1),
  os: z.string().min(1),
  apps: z.array(OfflineInventoryAppSchema),
});

// Hardening result schema
export const HardeningResultSchema = z.object({
  applicationId: z.string().min(1),
  benchmark: z.literal('CIS'),
  profile: z.string().min(1),
  score: z.number().min(0).max(100),
  total: z.number().int().min(0),
  passed: z.number().int().min(0),
  failed: z.number().int().min(0),
  warnings: z.number().int().min(0).optional().default(0),
  artifacts: z.array(z.object({
    type: z.string(),
    url: z.string().url(),
    sha256: z.string(),
  })).optional().default([]),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime(),
});

// Security scan result schema
export const SecurityScanResultSchema = z.object({
  applicationId: z.string().min(1),
  method: z.string().min(1),
  scope: z.string().min(1),
  findingsSummary: z.string().min(1),
  severityCounts: z.object({
    critical: z.number().int().min(0).default(0),
    high: z.number().int().min(0).default(0),
    medium: z.number().int().min(0).default(0),
    low: z.number().int().min(0).default(0),
  }).optional().default({
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  }),
  artifacts: z.array(z.object({
    type: z.string(),
    url: z.string().url(),
    sha256: z.string(),
  })).optional().default([]),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime(),
});

// Query parameter schemas
export const ProjectQuerySchema = z.object({
  ownerId: z.string().optional(),
  tags: z.string().optional(),
});

export const ApplicationQuerySchema = z.object({
  projectId: z.string().optional(),
  vendorKey: z.string().optional(),
  env: z.enum(['prod', 'nonprod', 'lab']).optional(),
});

// Export types
export type ProjectCreate = z.infer<typeof ProjectCreateSchema>;
export type ProjectUpdate = z.infer<typeof ProjectUpdateSchema>;
export type ApplicationCreate = z.infer<typeof ApplicationCreateSchema>;
export type ApplicationUpdate = z.infer<typeof ApplicationUpdateSchema>;
export type OfflineInventory = z.infer<typeof OfflineInventorySchema>;
export type HardeningResult = z.infer<typeof HardeningResultSchema>;
export type SecurityScanResult = z.infer<typeof SecurityScanResultSchema>;

/**
 * Middleware to validate request body against a Zod schema
 */
export const validateRequest = (schema: z.ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.errors.map(err => err.message);
      throw new ValidationError(errors.join(', '));
    }
    next();
  };
}; 