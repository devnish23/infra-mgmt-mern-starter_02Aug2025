import { VendorConnector, PatchFact, ReleaseNotes, EolFact } from './VendorConnector';

export class MockVendorConnector implements VendorConnector {
  private vendorKey = 'mock';

  getVendorKey(): string {
    return this.vendorKey;
  }

  getDisplayName(): string {
    return 'Mock Vendor';
  }

  async fetchLatestPatch(product: string, _version?: string): Promise<PatchFact> {
    const now = new Date();
    const releaseId = `mock-release-${Date.now()}`;
    
    // Mock patch data
    const patchFact: PatchFact = {
      applicationId: 'mock-app-id',
      source: 'mock-patch-source',
      vendorKey: this.vendorKey,
      releaseId,
      releaseDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      patchType: 'CVE',
      affectedProducts: [product],
      cves: ['CVE-2024-1234', 'CVE-2024-5678'],
      current: true,
      referenceUrl: `https://mock-vendor.com/releases/${releaseId}`,
      fetchedAt: now,
    };

    return patchFact;
  }

  async fetchEolInfo(product: string, version?: string): Promise<EolFact> {
    const now = new Date();
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    const twoYearsFromNow = new Date(now.getTime() + 2 * 365 * 24 * 60 * 60 * 1000);

    const eolFact: EolFact = {
      vendorKey: this.vendorKey,
      product,
      majorVersion: (version ? version.split('.')[0] : '1') as string,
      eolDate: oneYearFromNow,
      eoslDate: twoYearsFromNow,
      latestMajor: '9',
      latestMajorEol: new Date(now.getTime() + 3 * 365 * 24 * 60 * 60 * 1000),
      sourceUrl: `https://mock-vendor.com/eol/${product}`,
      fetchedAt: now,
    };

    return eolFact;
  }

  async fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes> {
    const referenceUrl = `https://mock-vendor.com/releases/${releaseId}`;
    
    return {
      text: `Mock Release Notes\nRelease ID: ${releaseId}\nThis is a mock release for testing purposes.`,
      referenceUrl,
    };
  }
} 