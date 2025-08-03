"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = exports.ApplicationQuerySchema = exports.ProjectQuerySchema = exports.SecurityScanResultSchema = exports.HardeningResultSchema = exports.OfflineInventorySchema = exports.OfflineInventoryAppSchema = exports.ApplicationUpdateSchema = exports.ApplicationCreateSchema = exports.ProjectUpdateSchema = exports.ProjectCreateSchema = void 0;
const zod_1 = require("zod");
const errors_1 = require("./errors");
exports.ProjectCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Project name is required'),
    ownerId: zod_1.z.string().min(1, 'Owner ID is required'),
    tags: zod_1.z.array(zod_1.z.string()).optional().default([]),
});
exports.ProjectUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    tags: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.ApplicationCreateSchema = zod_1.z.object({
    projectId: zod_1.z.string().min(1, 'Project ID is required'),
    vendorKey: zod_1.z.enum(['redhat', 'vmware', 'veritas', 'trellix', 'tenable', 'solarwinds'], {
        errorMap: () => ({ message: 'Invalid vendor key' }),
    }),
    name: zod_1.z.string().min(1, 'Application name is required'),
    product: zod_1.z.string().min(1, 'Product is required'),
    version: zod_1.z.string().min(1, 'Version is required'),
    env: zod_1.z.enum(['prod', 'nonprod', 'lab']).default('nonprod'),
    notes: zod_1.z.string().optional(),
});
exports.ApplicationUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    product: zod_1.z.string().min(1).optional(),
    version: zod_1.z.string().min(1).optional(),
    env: zod_1.z.enum(['prod', 'nonprod', 'lab']).optional(),
    notes: zod_1.z.string().optional(),
});
exports.OfflineInventoryAppSchema = zod_1.z.object({
    vendorKey: zod_1.z.enum(['redhat', 'vmware', 'veritas', 'trellix', 'tenable', 'solarwinds']),
    product: zod_1.z.string().min(1),
    version: zod_1.z.string().min(1),
    notes: zod_1.z.string().optional(),
});
exports.OfflineInventorySchema = zod_1.z.object({
    hostname: zod_1.z.string().min(1),
    os: zod_1.z.string().min(1),
    apps: zod_1.z.array(exports.OfflineInventoryAppSchema),
});
exports.HardeningResultSchema = zod_1.z.object({
    applicationId: zod_1.z.string().min(1),
    benchmark: zod_1.z.literal('CIS'),
    profile: zod_1.z.string().min(1),
    score: zod_1.z.number().min(0).max(100),
    total: zod_1.z.number().int().min(0),
    passed: zod_1.z.number().int().min(0),
    failed: zod_1.z.number().int().min(0),
    warnings: zod_1.z.number().int().min(0).optional().default(0),
    artifacts: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.string(),
        url: zod_1.z.string().url(),
        sha256: zod_1.z.string(),
    })).optional().default([]),
    startedAt: zod_1.z.string().datetime(),
    finishedAt: zod_1.z.string().datetime(),
});
exports.SecurityScanResultSchema = zod_1.z.object({
    applicationId: zod_1.z.string().min(1),
    method: zod_1.z.string().min(1),
    scope: zod_1.z.string().min(1),
    findingsSummary: zod_1.z.string().min(1),
    severityCounts: zod_1.z.object({
        critical: zod_1.z.number().int().min(0).default(0),
        high: zod_1.z.number().int().min(0).default(0),
        medium: zod_1.z.number().int().min(0).default(0),
        low: zod_1.z.number().int().min(0).default(0),
    }).optional().default({
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
    }),
    artifacts: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.string(),
        url: zod_1.z.string().url(),
        sha256: zod_1.z.string(),
    })).optional().default([]),
    startedAt: zod_1.z.string().datetime(),
    finishedAt: zod_1.z.string().datetime(),
});
exports.ProjectQuerySchema = zod_1.z.object({
    ownerId: zod_1.z.string().optional(),
    tags: zod_1.z.string().optional(),
});
exports.ApplicationQuerySchema = zod_1.z.object({
    projectId: zod_1.z.string().optional(),
    vendorKey: zod_1.z.string().optional(),
    env: zod_1.z.enum(['prod', 'nonprod', 'lab']).optional(),
});
const validateRequest = (schema) => {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error.errors.map(err => err.message);
            throw new errors_1.ValidationError(errors.join(', '));
        }
        next();
    };
};
exports.validateRequest = validateRequest;
//# sourceMappingURL=validation.js.map