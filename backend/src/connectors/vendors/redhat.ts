import axios from 'axios';
import { VendorConnector, PatchFact, EolFact, ReleaseNotes } from './VendorConnector';
import { logger } from '../../lib/logger';

export class RedHatConnector implements VendorConnector {
  private baseUrl = 'https://access.redhat.com/api';

  getVendorKey(): string {
    return 'redhat';
  }

  getDisplayName(): string {
    return 'Red Hat';
  }

  async fetchLatestPatch(product: string, version?: string): Promise<PatchFact> {
    try {
      const params: Record<string, any> = {};
      
      // Map common product names to Red Hat product identifiers
      if (version) {
        params['product'] = `Red Hat Enterprise Linux ${version}`;
      } else {
        params['product'] = 'Red Hat Enterprise Linux';
      }
      params['product'] = product;

      const response = await axios.get(`${this.baseUrl}/security/updates`, { params });
      
      const now = new Date();
      return {
        source: 'redhat-security-advisories',
        vendorKey: 'redhat',
        releaseId: response.data.id || 'RH-PATCH-001',
        releaseDate: new Date(response.data.releaseDate || Date.now()),
        patchType: 'CVE',
        affectedProducts: [product],
        cves: response.data.cveIds || [],
        current: true,
        referenceUrl: response.data.url || 'https://access.redhat.com/security/updates',
        fetchedAt: now,
      };
    } catch (error) {
      logger.warn({ error: (error as Error).message, product }, 'RedHat API failed, using fallback data');
      
      // Fallback data
      const now = new Date();
      return {
        source: 'redhat-security-advisories-fallback',
        vendorKey: 'redhat',
        releaseId: 'RH-FALLBACK-001',
        releaseDate: new Date(),
        patchType: 'CVE',
        affectedProducts: [product],
        cves: [],
        current: true,
        referenceUrl: 'https://access.redhat.com/security/updates',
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
        vendorKey: 'redhat',
        product,
        majorVersion: (version ? version.split('.')[0] : 'all') as string,
        eolDate: new Date(response.data.eolDate),
        sourceUrl: response.data.url || 'https://access.redhat.com/support/policy/updates/errata',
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
      logger.error({ error: (error as Error).message, product }, 'Failed to fetch Red Hat EOL info');
      
      // Fallback data based on known Red Hat lifecycle dates
      const rhelEOLDates: Record<string, { eol: Date }> = {
        '7': { eol: new Date('2024-06-30') },
        '8': { eol: new Date('2029-05-31') },
        '9': { eol: new Date('2032-05-31') }
      };

      const versionKey = version || '9';
      const eolDate = rhelEOLDates[versionKey]?.eol || new Date('2032-05-31');
      const majorVersion = version ? version.split('.')[0] : 'all';
      const now = new Date();

      return {
        vendorKey: 'redhat',
        product,
        majorVersion: majorVersion as string,
        eolDate,
        eoslDate: new Date(eolDate.getTime() + 365 * 24 * 60 * 60 * 1000), // 1 year after EOL
        latestMajor: '9',
        latestMajorEol: new Date('2032-05-31'),
        sourceUrl: 'https://access.redhat.com/support/policy/updates/errata',
        fetchedAt: now,
      };
    }
  }

  async fetchReleaseNotes(releaseId: string): Promise<ReleaseNotes> {
    try {
      const response = await axios.get(`${this.baseUrl}/releases/${releaseId}`);
      
      return {
        text: response.data.text || `Red Hat Release Notes for ${releaseId}`,
        referenceUrl: response.data.url || `https://access.redhat.com/releases/${releaseId}`,
      };
    } catch (error) {
      logger.warn({ error: (error as Error).message, releaseId }, 'RedHat release notes API failed, using fallback');
      
      return {
        text: `Red Hat Release Notes for ${releaseId}\nThis is fallback data when the API is unavailable.`,
        referenceUrl: `https://access.redhat.com/releases/${releaseId}`,
      };
    }
  }
} 