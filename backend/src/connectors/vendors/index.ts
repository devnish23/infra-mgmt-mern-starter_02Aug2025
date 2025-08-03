import { VendorConnector } from './VendorConnector';
import { MockVendorConnector } from './mockVendor';
import { RedHatConnector } from './redhat';
import { VMwareConnector } from './vmware';
import { MicrosoftConnector } from './microsoft';
import { logger } from '../../lib/logger';

export type VendorKey = 'mock' | 'redhat' | 'vmware' | 'microsoft';

class VendorConnectorFactory {
  private connectors: Map<VendorKey, VendorConnector> = new Map();

  constructor() {
    this.initializeConnectors();
  }

  private initializeConnectors() {
    // Initialize all available connectors
    this.connectors.set('mock', new MockVendorConnector());
    this.connectors.set('redhat', new RedHatConnector());
    this.connectors.set('vmware', new VMwareConnector());
    this.connectors.set('microsoft', new MicrosoftConnector());
  }

  getConnector(vendorKey: VendorKey): VendorConnector {
    const connector = this.connectors.get(vendorKey);
    if (!connector) {
      logger.error({ vendorKey }, 'Vendor connector not found');
      throw new Error(`Vendor connector not found: ${vendorKey}`);
    }
    return connector;
  }

  getAvailableVendors(): VendorKey[] {
    return Array.from(this.connectors.keys());
  }

  async resolveVendorFromProduct(productName: string): Promise<VendorKey | null> {
    const product = productName.toLowerCase();
    
    // Product to vendor mapping
    const vendorMapping: Record<string, VendorKey> = {
      // Red Hat products
      'rhel': 'redhat',
      'redhat': 'redhat',
      'red hat': 'redhat',
      'centos': 'redhat',
      'fedora': 'redhat',
      'openshift': 'redhat',
      'ansible': 'redhat',
      'jboss': 'redhat',
      'wildfly': 'redhat',
      
      // VMware products
      'vsphere': 'vmware',
      'esxi': 'vmware',
      'vcenter': 'vmware',
      'nsx': 'vmware',
      'vrealize': 'vmware',
      'horizon': 'vmware',
      'workspace one': 'vmware',
      'airwatch': 'vmware',
      'tanzu': 'vmware',
      'kubernetes': 'vmware',
      'tkg': 'vmware',
      
      // Microsoft products
      'windows': 'microsoft',
      'office': 'microsoft',
      'exchange': 'microsoft',
      'sharepoint': 'microsoft',
      'sql server': 'microsoft',
      'sql': 'microsoft',
      'azure': 'microsoft',
      'active directory': 'microsoft',
      'system center': 'microsoft',
      'sccm': 'microsoft',
      'scom': 'microsoft',
      'visual studio': 'microsoft',
      'dotnet': 'microsoft',
      '.net': 'microsoft',
      'powershell': 'microsoft',
      'iis': 'microsoft',
      'internet information services': 'microsoft',
    };

    // Check for exact matches first
    for (const [key, vendor] of Object.entries(vendorMapping)) {
      if (product.includes(key)) {
        return vendor;
      }
    }

    // Check for partial matches
    for (const [key, vendor] of Object.entries(vendorMapping)) {
      if (key.includes(product) || product.includes(key)) {
        return vendor;
      }
    }

    return null;
  }

  async getConnectorForProduct(productName: string): Promise<VendorConnector> {
    const vendorKey = await this.resolveVendorFromProduct(productName);
    if (vendorKey) {
      return this.getConnector(vendorKey);
    }
    
    // Fallback to mock connector if no vendor is identified
    logger.warn({ productName }, 'No vendor identified for product, using mock connector');
    return this.getConnector('mock');
  }
}

// Export singleton instance
export const vendorConnectorFactory = new VendorConnectorFactory();

// Re-export types and connectors for convenience
export * from './VendorConnector';
export { MockVendorConnector } from './mockVendor';
export { RedHatConnector } from './redhat';
export { VMwareConnector } from './vmware';
export { MicrosoftConnector } from './microsoft'; 