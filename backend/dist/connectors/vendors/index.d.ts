import { VendorConnector } from './VendorConnector';
export type VendorKey = 'mock' | 'redhat' | 'vmware' | 'microsoft';
declare class VendorConnectorFactory {
    private connectors;
    constructor();
    private initializeConnectors;
    getConnector(vendorKey: VendorKey): VendorConnector;
    getAvailableVendors(): VendorKey[];
    resolveVendorFromProduct(productName: string): Promise<VendorKey | null>;
    getConnectorForProduct(productName: string): Promise<VendorConnector>;
}
export declare const vendorConnectorFactory: VendorConnectorFactory;
export * from './VendorConnector';
export { MockVendorConnector } from './mockVendor';
export { RedHatConnector } from './redhat';
export { VMwareConnector } from './vmware';
export { MicrosoftConnector } from './microsoft';
//# sourceMappingURL=index.d.ts.map