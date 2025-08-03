export interface PatchFact {
    applicationId?: string;
    source: string;
    vendorKey: string;
    releaseId: string;
    releaseDate: Date;
    patchType: 'CVE' | 'Bugfix' | 'Function';
    affectedProducts: string[];
    cves: string[];
    current: boolean;
    referenceUrl: string;
    fetchedAt: Date;
}
export interface EolFact {
    applicationId?: string;
    vendorKey: string;
    product: string;
    majorVersion: string;
    eolDate: Date;
    eoslDate?: Date;
    latestMajor?: string;
    latestMajorEol?: Date;
    sourceUrl: string;
    fetchedAt: Date;
}
export interface ReleaseNotes {
    text: string;
    referenceUrl: string;
}
export interface ProductResolution {
    vendorKey: string;
    product: string;
    majorVersion?: string;
}
export type VendorKey = 'redhat' | 'vmware' | 'microsoft' | 'mock';
export interface VendorConnector {
    fetchLatestPatch(product: string, version?: string): Promise<PatchFact>;
    fetchEolInfo(product: string, version?: string): Promise<EolFact>;
    fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes>;
    getVendorKey(): string;
    getDisplayName(): string;
}
//# sourceMappingURL=VendorConnector.d.ts.map