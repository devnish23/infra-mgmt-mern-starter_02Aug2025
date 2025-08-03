import axios from 'axios';
import { VendorConnector, PatchFact, EolFact, ReleaseNotes } from './VendorConnector';
import { logger } from '../../lib/logger';

export class MicrosoftConnector implements VendorConnector {
  private baseUrl = 'https://api.microsoft.com';

  getVendorKey(): string {
    return 'microsoft';
  }

  getDisplayName(): string {
    return 'Microsoft';
  }

  async fetchLatestPatch(product: string, version?: string): Promise<PatchFact> {
    try {
      const params: Record<string, any> = { product };
      if (version) {
        params['version'] = version;
      }

      const response = await axios.get(`${this.baseUrl}/security/updates`, { params });
      
      const now = new Date();
      return {
        source: 'microsoft-security-advisories',
        vendorKey: 'microsoft',
        releaseId: response.data.id || 'MSRC-2024-001',
        releaseDate: new Date(response.data.releaseDate || Date.now()),
        patchType: 'CVE',
        affectedProducts: [product],
        cves: response.data.cveIds || [],
        current: true,
        referenceUrl: response.data.url || 'https://msrc.microsoft.com/update-guide',
        fetchedAt: now,
      };
    } catch (error) {
      logger.warn({ error: (error as Error).message, product }, 'Microsoft API failed, using fallback data');
      
      // Fallback data
      const now = new Date();
      return {
        source: 'microsoft-security-updates-fallback',
        vendorKey: 'microsoft',
        releaseId: 'MSRC-FALLBACK-001',
        releaseDate: new Date(),
        patchType: 'CVE',
        affectedProducts: [product],
        cves: [],
        current: true,
        referenceUrl: 'https://msrc.microsoft.com/update-guide',
        fetchedAt: now,
      };
    }
  }

  async fetchEolInfo(product: string, version?: string): Promise<EolFact> {
    try {
      const params: Record<string, any> = { product };
      if (version) {
        params['version'] = version;
      }

      const response = await axios.get(`${this.baseUrl}/lifecycle`, { params });
      
      const now = new Date();
      const result: EolFact = {
        vendorKey: 'microsoft',
        product,
        majorVersion: (version ? version.split('.')[0] : 'all') as string,
        eolDate: new Date(response.data.eolDate),
        sourceUrl: response.data.url || 'https://docs.microsoft.com/lifecycle',
        fetchedAt: now,
      };
      
      if (response.data.extendedSupportDate) {
        result.eoslDate = new Date(response.data.extendedSupportDate);
      }
      
      if (response.data.latestMajorEol) {
        result.latestMajorEol = new Date(response.data.latestMajorEol);
      }
      
      if (response.data.latestMajor) {
        result.latestMajor = response.data.latestMajor;
      }
      
      return result;
    } catch (error) {
      logger.error({ error: (error as Error).message, product }, 'Failed to fetch Microsoft EOL info');
      
      // Fallback data based on known Microsoft lifecycle dates
      const windowsEOLDates: Record<string, { eol: Date }> = {
        '2016': { eol: new Date('2027-01-12') },
        '2019': { eol: new Date('2029-01-09') },
        '2022': { eol: new Date('2031-10-14') }
      };

      const versionKey = version || '2022';
      const eolDate = windowsEOLDates[versionKey]?.eol || new Date('2031-10-14');
      const majorVersion = version ? version.split('.')[0] : 'all';
      const now = new Date();

      return {
        vendorKey: 'microsoft',
        product,
        majorVersion: majorVersion as string,
        eolDate,
        eoslDate: new Date(eolDate.getTime() + 365 * 24 * 60 * 60 * 1000), // 1 year after EOL
        latestMajor: '2022',
        latestMajorEol: new Date('2031-10-14'),
        sourceUrl: 'https://docs.microsoft.com/lifecycle',
        fetchedAt: now,
      };
    }
  }

  async fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes> {
    try {
      const response = await axios.get(`${this.baseUrl}/releases/${releaseId}`);
      
      return {
        text: response.data.text || `Microsoft Release Notes for ${releaseId}`,
        referenceUrl: response.data.url || `https://msrc.microsoft.com/releases/${releaseId}`,
      };
    } catch (error) {
      logger.warn({ error: (error as Error).message, releaseId }, 'Microsoft release notes API failed, using fallback');
      
      return {
        text: `Microsoft Release Notes for ${releaseId}\nThis is fallback data when the API is unavailable.`,
        referenceUrl: `https://api.microsoft.com/releases/${releaseId}`,
      };
    }
  }
} 