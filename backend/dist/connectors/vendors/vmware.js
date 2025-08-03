"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VMwareConnector = void 0;
class VMwareConnector {
    getVendorKey() {
        return 'vmware';
    }
    getDisplayName() {
        return 'VMware';
    }
    async fetchLatestPatch(product) {
        const now = new Date();
        return {
            source: 'vmware-security-advisories-fallback',
            vendorKey: 'vmware',
            releaseId: 'VMSA-FALLBACK-001',
            releaseDate: new Date(),
            patchType: 'CVE',
            affectedProducts: [product],
            cves: [],
            current: true,
            referenceUrl: 'https://www.vmware.com/security/advisories',
            fetchedAt: now,
        };
    }
    async fetchEolInfo(product, version) {
        const now = new Date();
        const eolDate = new Date('2030-04-02');
        return {
            vendorKey: 'vmware',
            product,
            majorVersion: (version ? version.split('.')[0] : 'all'),
            eolDate,
            eoslDate: new Date(eolDate.getTime() + 365 * 24 * 60 * 60 * 1000),
            latestMajor: '8',
            latestMajorEol: new Date('2030-04-02'),
            sourceUrl: 'https://www.vmware.com/support/policies',
            fetchedAt: now,
        };
    }
    async fetchReleaseNotes(releaseId) {
        return {
            text: `VMware Release Notes for ${releaseId}\nThis is fallback data when the API is unavailable.`,
            referenceUrl: `https://www.vmware.com/releases/${releaseId}`,
        };
    }
}
exports.VMwareConnector = VMwareConnector;
//# sourceMappingURL=vmware.js.map