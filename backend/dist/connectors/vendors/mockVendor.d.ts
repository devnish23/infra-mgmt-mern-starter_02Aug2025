import { VendorConnector, PatchFact, ReleaseNotes, EolFact } from './VendorConnector';
export declare class MockVendorConnector implements VendorConnector {
    private vendorKey;
    getVendorKey(): string;
    getDisplayName(): string;
    fetchLatestPatch(product: string, _version?: string): Promise<PatchFact>;
    fetchEolInfo(product: string, version?: string): Promise<EolFact>;
    fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes>;
}
//# sourceMappingURL=mockVendor.d.ts.map