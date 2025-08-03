import { describe, it, expect, beforeEach } from 'vitest';
import { RedHatConnector } from '../connectors/vendors/redhat';
import { VMwareConnector } from '../connectors/vendors/vmware';
import { MicrosoftConnector } from '../connectors/vendors/microsoft';
import { MockVendorConnector } from '../connectors/vendors/mockVendor';

describe('Vendor Connectors', () => {
  describe('MockVendorConnector', () => {
    let connector: MockVendorConnector;

    beforeEach(() => {
      connector = new MockVendorConnector();
    });

    it('should return vendor key', () => {
      expect(connector.getVendorKey()).toBe('mock');
    });

    it('should return display name', () => {
      expect(connector.getDisplayName()).toBe('Mock Vendor');
    });

    it('should fetch latest patch', async () => {
      const patchFact = await connector.fetchLatestPatch('Test Product', '1.0');
      expect(patchFact.vendorKey).toBe('mock');
      expect(patchFact.source).toBe('mock-patch-source');
      expect(patchFact.affectedProducts).toContain('Test Product');
    });

    it('should fetch EOL information', async () => {
      const eolFact = await connector.fetchEolInfo('Test Product', '1.0');
      expect(eolFact.vendorKey).toBe('mock');
      expect(eolFact.product).toBe('Test Product');
      expect(eolFact.eolDate).toBeInstanceOf(Date);
    });

    it('should fetch release notes', async () => {
      const releaseNotes = await connector.fetchReleaseNotes('TEST-2024-001');
      expect(releaseNotes.referenceUrl).toContain('mock-vendor.com');
      expect(typeof releaseNotes.text).toBe('string');
    });
  });

  describe('RedHatConnector', () => {
    let connector: RedHatConnector;

    beforeEach(() => {
      connector = new RedHatConnector();
    });

    it('should return vendor key', () => {
      expect(connector.getVendorKey()).toBe('redhat');
    });

    it('should return display name', () => {
      expect(connector.getDisplayName()).toBe('Red Hat');
    });

    it('should fetch latest patch', async () => {
      const patchFact = await connector.fetchLatestPatch('Red Hat Enterprise Linux', '8');
      expect(patchFact.vendorKey).toBe('redhat');
      expect(patchFact.source).toContain('redhat-security-advisories');
      expect(patchFact.affectedProducts).toContain('Red Hat Enterprise Linux');
      expect(patchFact.referenceUrl).toContain('access.redhat.com');
    });

    it('should fetch EOL information', async () => {
      const eolFact = await connector.fetchEolInfo('Red Hat Enterprise Linux', '8');
      expect(eolFact.vendorKey).toBe('redhat');
      expect(eolFact.product).toBe('Red Hat Enterprise Linux');
      expect(eolFact.eolDate).toBeInstanceOf(Date);
    });

    it('should fetch release notes', async () => {
      const releaseNotes = await connector.fetchReleaseNotes('RHSA-2024-1234');
      expect(releaseNotes.referenceUrl).toContain('access.redhat.com');
      expect(typeof releaseNotes.text).toBe('string');
    });
  });

  describe('VMwareConnector', () => {
    let connector: VMwareConnector;

    beforeEach(() => {
      connector = new VMwareConnector();
    });

    it('should return vendor key', () => {
      expect(connector.getVendorKey()).toBe('vmware');
    });

    it('should return display name', () => {
      expect(connector.getDisplayName()).toBe('VMware');
    });

    it('should fetch latest patch', async () => {
      const patchFact = await connector.fetchLatestPatch('VMware vSphere', '7.0');
      expect(patchFact.vendorKey).toBe('vmware');
      expect(patchFact.source).toContain('vmware-security');
      expect(patchFact.affectedProducts).toContain('VMware vSphere');
      expect(patchFact.referenceUrl).toContain('vmware.com');
    }, 10000);

    it('should fetch EOL information', async () => {
      const eolFact = await connector.fetchEolInfo('VMware vSphere', '7.0');
      expect(eolFact.vendorKey).toBe('vmware');
      expect(eolFact.product).toBe('VMware vSphere');
      expect(eolFact.eolDate).toBeInstanceOf(Date);
    }, 10000);

    it('should fetch release notes', async () => {
      const releaseNotes = await connector.fetchReleaseNotes('VMSA-2024-1234');
      expect(releaseNotes.referenceUrl).toContain('vmware.com');
      expect(typeof releaseNotes.text).toBe('string');
    }, 10000);
  });

  describe('MicrosoftConnector', () => {
    let connector: MicrosoftConnector;

    beforeEach(() => {
      connector = new MicrosoftConnector();
    });

    it('should return vendor key', () => {
      expect(connector.getVendorKey()).toBe('microsoft');
    });

    it('should return display name', () => {
      expect(connector.getDisplayName()).toBe('Microsoft');
    });

    it('should fetch latest patch', async () => {
      const patchFact = await connector.fetchLatestPatch('Microsoft Windows Server', '2019');
      expect(patchFact.vendorKey).toBe('microsoft');
      expect(patchFact.source).toContain('microsoft-security');
      expect(patchFact.affectedProducts).toContain('Microsoft Windows Server');
      expect(patchFact.referenceUrl).toContain('msrc.microsoft.com');
    });

    it('should fetch EOL information', async () => {
      const eolFact = await connector.fetchEolInfo('Microsoft Windows Server', '2019');
      expect(eolFact.vendorKey).toBe('microsoft');
      expect(eolFact.product).toBe('Microsoft Windows Server');
      expect(eolFact.eolDate).toBeInstanceOf(Date);
    });

    it('should fetch release notes', async () => {
      const releaseNotes = await connector.fetchReleaseNotes('MSRC-2024-1234');
      expect(releaseNotes.referenceUrl).toContain('microsoft.com');
      expect(typeof releaseNotes.text).toBe('string');
    });
  });

  describe('Error Handling', () => {
    it('should handle API failures gracefully', async () => {
      const connector = new RedHatConnector();
      
      // Test with invalid endpoint to trigger error handling
      try {
        await connector.fetchLatestPatch('invalid-product');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain('RedHat API request failed');
      }
    });

    it('should provide fallback data when APIs are unavailable', async () => {
      const connector = new VMwareConnector();
      
      // This should return fallback data when API fails
      const patchFact = await connector.fetchLatestPatch('VMware vSphere', '7.0');
      expect(patchFact.vendorKey).toBe('vmware');
      expect(patchFact.source).toContain('fallback');
    }, 10000);
  });
}); 