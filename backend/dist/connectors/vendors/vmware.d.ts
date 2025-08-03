import { VendorConnector, PatchFact, EolFact, ReleaseNotes } from './VendorConnector';
export declare class VMwareConnector implements VendorConnector {
    getVendorKey(): string;
    getDisplayName(): string;
    fetchLatestPatch(product: string): Promise<PatchFact>;
    fetchEolInfo(product: string, version?: string): Promise<EolFact>;
    fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes>;
}
//# sourceMappingURL=vmware.d.ts.map