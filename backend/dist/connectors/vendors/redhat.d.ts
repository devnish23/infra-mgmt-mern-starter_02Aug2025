import { VendorConnector, PatchFact, EolFact, ReleaseNotes } from './VendorConnector';
export declare class RedHatConnector implements VendorConnector {
    private baseUrl;
    getVendorKey(): string;
    getDisplayName(): string;
    fetchLatestPatch(product: string, version?: string): Promise<PatchFact>;
    fetchEolInfo(product: string, version?: string): Promise<EolFact>;
    fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes>;
}
//# sourceMappingURL=redhat.d.ts.map