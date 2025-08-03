export declare const initializeWorkers: () => void;
export declare const addInventoryJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const addVendorSyncJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const addSecurityScanJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const addPatchManagementJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const addAutofixJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const addHardenJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const addScanJob: (data: any) => Promise<import("bull").Job<any> | {
    id: string;
    data: any;
    timestamp: number;
}>;
export declare const getJobStatus: (jobId: string, queueName: string) => Promise<{
    id: string;
    state: string;
    progress: number;
    result: {
        message: string;
    };
    failedReason: null;
    timestamp: number;
    processedOn: number;
    finishedOn: number;
} | {
    id: import("bull").JobId;
    state: import("bull").JobStatus | "stuck";
    progress: any;
    result: any;
    failedReason: string | undefined;
    timestamp: number;
    processedOn: number | undefined;
    finishedOn: number | undefined;
} | null>;
export declare function getQueueStats(): Promise<Record<string, any>>;
export declare const cleanupJobs: () => Promise<void>;
//# sourceMappingURL=worker.d.ts.map