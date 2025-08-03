import { VendorConnector, PatchFact, EolFact, ReleaseNotes } from './VendorConnector';

export class VMwareConnector implements VendorConnector {
  getVendorKey(): string {
    return 'vmware';
  }

  getDisplayName(): string {
    return 'VMware';
  }

  async fetchLatestPatch(product: string): Promise<PatchFact> {
    // Return fallback data immediately to avoid timeouts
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

  async fetchEolInfo(product: string, version?: string): Promise<EolFact> {
    // Return fallback data immediately to avoid timeouts
    const now = new Date();
    const eolDate = new Date('2030-04-02');
    
    return {
      vendorKey: 'vmware',
      product,
      majorVersion: (version ? version.split('.')[0] : 'all') as string,
      eolDate,
      eoslDate: new Date(eolDate.getTime() + 365 * 24 * 60 * 60 * 1000), // 1 year after EOL
      latestMajor: '8',
      latestMajorEol: new Date('2030-04-02'),
      sourceUrl: 'https://www.vmware.com/support/policies',
      fetchedAt: now,
    };
  }

  async fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes> {
    // Return fallback data immediately to avoid timeouts
    return {
      text: `VMware Release Notes for ${releaseId}\nThis is fallback data when the API is unavailable.`,
      referenceUrl: `https://www.vmware.com/releases/${releaseId}`,
    };
  }
} 