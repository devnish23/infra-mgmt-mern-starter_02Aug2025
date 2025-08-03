"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MicrosoftConnector = exports.VMwareConnector = exports.RedHatConnector = exports.MockVendorConnector = exports.vendorConnectorFactory = void 0;
const mockVendor_1 = require("./mockVendor");
const redhat_1 = require("./redhat");
const vmware_1 = require("./vmware");
const microsoft_1 = require("./microsoft");
const logger_1 = require("../../lib/logger");
class VendorConnectorFactory {
    connectors = new Map();
    constructor() {
        this.initializeConnectors();
    }
    initializeConnectors() {
        this.connectors.set('mock', new mockVendor_1.MockVendorConnector());
        this.connectors.set('redhat', new redhat_1.RedHatConnector());
        this.connectors.set('vmware', new vmware_1.VMwareConnector());
        this.connectors.set('microsoft', new microsoft_1.MicrosoftConnector());
    }
    getConnector(vendorKey) {
        const connector = this.connectors.get(vendorKey);
        if (!connector) {
            logger_1.logger.error({ vendorKey }, 'Vendor connector not found');
            throw new Error(`Vendor connector not found: ${vendorKey}`);
        }
        return connector;
    }
    getAvailableVendors() {
        return Array.from(this.connectors.keys());
    }
    async resolveVendorFromProduct(productName) {
        const product = productName.toLowerCase();
        const vendorMapping = {
            'rhel': 'redhat',
            'redhat': 'redhat',
            'red hat': 'redhat',
            'centos': 'redhat',
            'fedora': 'redhat',
            'openshift': 'redhat',
            'ansible': 'redhat',
            'jboss': 'redhat',
            'wildfly': 'redhat',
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
        for (const [key, vendor] of Object.entries(vendorMapping)) {
            if (product.includes(key)) {
                return vendor;
            }
        }
        for (const [key, vendor] of Object.entries(vendorMapping)) {
            if (key.includes(product) || product.includes(key)) {
                return vendor;
            }
        }
        return null;
    }
    async getConnectorForProduct(productName) {
        const vendorKey = await this.resolveVendorFromProduct(productName);
        if (vendorKey) {
            return this.getConnector(vendorKey);
        }
        logger_1.logger.warn({ productName }, 'No vendor identified for product, using mock connector');
        return this.getConnector('mock');
    }
}
exports.vendorConnectorFactory = new VendorConnectorFactory();
__exportStar(require("./VendorConnector"), exports);
var mockVendor_2 = require("./mockVendor");
Object.defineProperty(exports, "MockVendorConnector", { enumerable: true, get: function () { return mockVendor_2.MockVendorConnector; } });
var redhat_2 = require("./redhat");
Object.defineProperty(exports, "RedHatConnector", { enumerable: true, get: function () { return redhat_2.RedHatConnector; } });
var vmware_2 = require("./vmware");
Object.defineProperty(exports, "VMwareConnector", { enumerable: true, get: function () { return vmware_2.VMwareConnector; } });
var microsoft_2 = require("./microsoft");
Object.defineProperty(exports, "MicrosoftConnector", { enumerable: true, get: function () { return microsoft_2.MicrosoftConnector; } });
//# sourceMappingURL=index.js.map