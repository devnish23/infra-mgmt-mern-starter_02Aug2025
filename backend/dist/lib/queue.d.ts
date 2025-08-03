import Queue from 'bull';
export declare const QUEUE_NAMES: {
    readonly INVENTORY_PROCESSING: "inventory-processing";
    readonly VENDOR_SYNC: "vendor-sync";
    readonly SECURITY_SCAN: "security-scan";
    readonly PATCH_MANAGEMENT: "patch-management";
    readonly AUTOFIX: "autofix";
    readonly HARDEN: "harden";
    readonly SCAN: "scan";
};
declare let inventoryQueue: Queue.Queue;
declare let vendorSyncQueue: Queue.Queue;
declare let securityScanQueue: Queue.Queue;
declare let patchManagementQueue: Queue.Queue;
declare let autofixQueue: Queue.Queue;
declare let hardenQueue: Queue.Queue;
declare let scanQueue: Queue.Queue;
export declare const queueOptions: {
    defaultJobOptions: {
        removeOnComplete: number;
        removeOnFail: number;
        attempts: number;
        backoff: {
            type: string;
            delay: number;
        };
    };
    inventory: {
        concurrency: number;
        timeout: number;
    };
    vendorSync: {
        concurrency: number;
        timeout: number;
    };
    securityScan: {
        concurrency: number;
        timeout: number;
    };
    patchManagement: {
        concurrency: number;
        timeout: number;
    };
    autofix: {
        concurrency: number;
        timeout: number;
    };
    harden: {
        concurrency: number;
        timeout: number;
    };
    scan: {
        concurrency: number;
        timeout: number;
    };
};
export declare const gracefulShutdown: () => Promise<void>;
export declare const queues: {
    inventory: Queue.Queue<any>;
    vendorSync: Queue.Queue<any>;
    securityScan: Queue.Queue<any>;
    patchManagement: Queue.Queue<any>;
    autofix: Queue.Queue<any>;
    harden: Queue.Queue<any>;
    scan: Queue.Queue<any>;
};
export { inventoryQueue, vendorSyncQueue, securityScanQueue, patchManagementQueue, autofixQueue, hardenQueue, scanQueue, };
//# sourceMappingURL=queue.d.ts.map