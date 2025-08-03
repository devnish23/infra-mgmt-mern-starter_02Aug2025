"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockVendorConnector = void 0;
class MockVendorConnector {
    vendorKey = 'mock';
    getVendorKey() {
        return this.vendorKey;
    }
    getDisplayName() {
        return 'Mock Vendor';
    }
    async fetchLatestPatch(product, _version) {
        const now = new Date();
        const releaseId = `mock-release-${Date.now()}`;
        const patchFact = {
            applicationId: 'mock-app-id',
            source: 'mock-patch-source',
            vendorKey: this.vendorKey,
            releaseId,
            releaseDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
            patchType: 'CVE',
            affectedProducts: [product],
            cves: ['CVE-2024-1234', 'CVE-2024-5678'],
            current: true,
            referenceUrl: `https://mock-vendor.com/releases/${releaseId}`,
            fetchedAt: now,
        };
        return patchFact;
    }
    async fetchEolInfo(product, version) {
        const now = new Date();
        const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
        const twoYearsFromNow = new Date(now.getTime() + 2 * 365 * 24 * 60 * 60 * 1000);
        const eolFact = {
            vendorKey: this.vendorKey,
            product,
            majorVersion: (version ? version.split('.')[0] : '1'),
            eolDate: oneYearFromNow,
            eoslDate: twoYearsFromNow,
            latestMajor: '9',
            latestMajorEol: new Date(now.getTime() + 3 * 365 * 24 * 60 * 60 * 1000),
            sourceUrl: `https://mock-vendor.com/eol/${product}`,
            fetchedAt: now,
        };
        return eolFact;
    }
    async fetchReleaseNotes(releaseId) {
        const referenceUrl = `https://mock-vendor.com/releases/${releaseId}`;
        return {
            text: `Mock Release Notes\nRelease ID: ${releaseId}\nThis is a mock release for testing purposes.`,
            referenceUrl,
        };
    }
}
exports.MockVendorConnector = MockVendorConnector;
//# sourceMappingURL=mockVendor.js.map