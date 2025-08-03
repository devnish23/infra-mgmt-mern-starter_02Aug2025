import { Job } from 'bull';
interface InventoryJobData {
    hostname: string;
    os: string;
    apps: Array<{
        name: string;
        version: string;
        vendor?: string;
    }>;
    userId?: string;
    requestId?: string;
}
interface VendorSyncJobData {
    vendorKey: string;
    userId?: string;
    requestId?: string;
}
interface HardenJobData {
    targets: string[];
    options: Record<string, any>;
    userId?: string;
    requestId?: string;
}
interface ScanJobData {
    targets: string[];
    scanType: 'nmap' | 'dependency' | 'configuration' | 'authenticated';
    options: Record<string, any>;
    userId?: string;
    requestId?: string;
}
export declare function processInventoryJob(job: Job<InventoryJobData>): Promise<void>;
export declare function processVendorSyncJob(job: Job<VendorSyncJobData>): Promise<void>;
export declare function processHardenJob(job: Job<HardenJobData>): Promise<void>;
export declare function processScanJob(job: Job<ScanJobData>): Promise<void>;
export {};
//# sourceMappingURL=processors.d.ts.map