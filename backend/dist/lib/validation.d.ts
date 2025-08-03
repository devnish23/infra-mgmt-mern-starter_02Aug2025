import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
export declare const ProjectCreateSchema: z.ZodObject<{
    name: z.ZodString;
    ownerId: z.ZodString;
    tags: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    ownerId: string;
    tags: string[];
}, {
    name: string;
    ownerId: string;
    tags?: string[] | undefined;
}>;
export declare const ProjectUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    tags?: string[] | undefined;
}, {
    name?: string | undefined;
    tags?: string[] | undefined;
}>;
export declare const ApplicationCreateSchema: z.ZodObject<{
    projectId: z.ZodString;
    vendorKey: z.ZodEnum<["redhat", "vmware", "veritas", "trellix", "tenable", "solarwinds"]>;
    name: z.ZodString;
    product: z.ZodString;
    version: z.ZodString;
    env: z.ZodDefault<z.ZodEnum<["prod", "nonprod", "lab"]>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    version: string;
    projectId: string;
    vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
    product: string;
    env: "prod" | "nonprod" | "lab";
    notes?: string | undefined;
}, {
    name: string;
    version: string;
    projectId: string;
    vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
    product: string;
    env?: "prod" | "nonprod" | "lab" | undefined;
    notes?: string | undefined;
}>;
export declare const ApplicationUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    product: z.ZodOptional<z.ZodString>;
    version: z.ZodOptional<z.ZodString>;
    env: z.ZodOptional<z.ZodEnum<["prod", "nonprod", "lab"]>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    version?: string | undefined;
    product?: string | undefined;
    env?: "prod" | "nonprod" | "lab" | undefined;
    notes?: string | undefined;
}, {
    name?: string | undefined;
    version?: string | undefined;
    product?: string | undefined;
    env?: "prod" | "nonprod" | "lab" | undefined;
    notes?: string | undefined;
}>;
export declare const OfflineInventoryAppSchema: z.ZodObject<{
    vendorKey: z.ZodEnum<["redhat", "vmware", "veritas", "trellix", "tenable", "solarwinds"]>;
    product: z.ZodString;
    version: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    version: string;
    vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
    product: string;
    notes?: string | undefined;
}, {
    version: string;
    vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
    product: string;
    notes?: string | undefined;
}>;
export declare const OfflineInventorySchema: z.ZodObject<{
    hostname: z.ZodString;
    os: z.ZodString;
    apps: z.ZodArray<z.ZodObject<{
        vendorKey: z.ZodEnum<["redhat", "vmware", "veritas", "trellix", "tenable", "solarwinds"]>;
        product: z.ZodString;
        version: z.ZodString;
        notes: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        version: string;
        vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
        product: string;
        notes?: string | undefined;
    }, {
        version: string;
        vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
        product: string;
        notes?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    hostname: string;
    os: string;
    apps: {
        version: string;
        vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
        product: string;
        notes?: string | undefined;
    }[];
}, {
    hostname: string;
    os: string;
    apps: {
        version: string;
        vendorKey: "redhat" | "vmware" | "veritas" | "trellix" | "tenable" | "solarwinds";
        product: string;
        notes?: string | undefined;
    }[];
}>;
export declare const HardeningResultSchema: z.ZodObject<{
    applicationId: z.ZodString;
    benchmark: z.ZodLiteral<"CIS">;
    profile: z.ZodString;
    score: z.ZodNumber;
    total: z.ZodNumber;
    passed: z.ZodNumber;
    failed: z.ZodNumber;
    warnings: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    artifacts: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodString;
        url: z.ZodString;
        sha256: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        type: string;
        url: string;
        sha256: string;
    }, {
        type: string;
        url: string;
        sha256: string;
    }>, "many">>>;
    startedAt: z.ZodString;
    finishedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    failed: number;
    applicationId: string;
    benchmark: "CIS";
    profile: string;
    score: number;
    total: number;
    passed: number;
    warnings: number;
    artifacts: {
        type: string;
        url: string;
        sha256: string;
    }[];
    startedAt: string;
    finishedAt: string;
}, {
    failed: number;
    applicationId: string;
    benchmark: "CIS";
    profile: string;
    score: number;
    total: number;
    passed: number;
    startedAt: string;
    finishedAt: string;
    warnings?: number | undefined;
    artifacts?: {
        type: string;
        url: string;
        sha256: string;
    }[] | undefined;
}>;
export declare const SecurityScanResultSchema: z.ZodObject<{
    applicationId: z.ZodString;
    method: z.ZodString;
    scope: z.ZodString;
    findingsSummary: z.ZodString;
    severityCounts: z.ZodDefault<z.ZodOptional<z.ZodObject<{
        critical: z.ZodDefault<z.ZodNumber>;
        high: z.ZodDefault<z.ZodNumber>;
        medium: z.ZodDefault<z.ZodNumber>;
        low: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        critical: number;
        high: number;
        medium: number;
        low: number;
    }, {
        critical?: number | undefined;
        high?: number | undefined;
        medium?: number | undefined;
        low?: number | undefined;
    }>>>;
    artifacts: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodString;
        url: z.ZodString;
        sha256: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        type: string;
        url: string;
        sha256: string;
    }, {
        type: string;
        url: string;
        sha256: string;
    }>, "many">>>;
    startedAt: z.ZodString;
    finishedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    applicationId: string;
    method: string;
    artifacts: {
        type: string;
        url: string;
        sha256: string;
    }[];
    startedAt: string;
    scope: string;
    findingsSummary: string;
    severityCounts: {
        critical: number;
        high: number;
        medium: number;
        low: number;
    };
    finishedAt: string;
}, {
    applicationId: string;
    method: string;
    startedAt: string;
    scope: string;
    findingsSummary: string;
    finishedAt: string;
    artifacts?: {
        type: string;
        url: string;
        sha256: string;
    }[] | undefined;
    severityCounts?: {
        critical?: number | undefined;
        high?: number | undefined;
        medium?: number | undefined;
        low?: number | undefined;
    } | undefined;
}>;
export declare const ProjectQuerySchema: z.ZodObject<{
    ownerId: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    ownerId?: string | undefined;
    tags?: string | undefined;
}, {
    ownerId?: string | undefined;
    tags?: string | undefined;
}>;
export declare const ApplicationQuerySchema: z.ZodObject<{
    projectId: z.ZodOptional<z.ZodString>;
    vendorKey: z.ZodOptional<z.ZodString>;
    env: z.ZodOptional<z.ZodEnum<["prod", "nonprod", "lab"]>>;
}, "strip", z.ZodTypeAny, {
    projectId?: string | undefined;
    vendorKey?: string | undefined;
    env?: "prod" | "nonprod" | "lab" | undefined;
}, {
    projectId?: string | undefined;
    vendorKey?: string | undefined;
    env?: "prod" | "nonprod" | "lab" | undefined;
}>;
export type ProjectCreate = z.infer<typeof ProjectCreateSchema>;
export type ProjectUpdate = z.infer<typeof ProjectUpdateSchema>;
export type ApplicationCreate = z.infer<typeof ApplicationCreateSchema>;
export type ApplicationUpdate = z.infer<typeof ApplicationUpdateSchema>;
export type OfflineInventory = z.infer<typeof OfflineInventorySchema>;
export type HardeningResult = z.infer<typeof HardeningResultSchema>;
export type SecurityScanResult = z.infer<typeof SecurityScanResultSchema>;
export declare const validateRequest: (schema: z.ZodSchema) => (req: Request, _res: Response, next: NextFunction) => void;
//# sourceMappingURL=validation.d.ts.map