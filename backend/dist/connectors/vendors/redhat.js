"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedHatConnector = void 0;
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../../lib/logger");
class RedHatConnector {
    baseUrl = 'https://access.redhat.com/api';
    getVendorKey() {
        return 'redhat';
    }
    getDisplayName() {
        return 'Red Hat';
    }
    async fetchLatestPatch(product, version) {
        try {
            const params = {};
            if (version) {
                params['product'] = `Red Hat Enterprise Linux ${version}`;
            }
            else {
                params['product'] = 'Red Hat Enterprise Linux';
            }
            params['product'] = product;
            const response = await axios_1.default.get(`${this.baseUrl}/security/updates`, { params });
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
        }
        catch (error) {
            logger_1.logger.warn({ error: error.message, product }, 'RedHat API failed, using fallback data');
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
    async fetchEolInfo(product, version) {
        try {
            const params = { product };
            if (version) {
                params['version'] = version;
            }
            const response = await axios_1.default.get(`${this.baseUrl}/lifecycle`, { params });
            const now = new Date();
            const result = {
                vendorKey: 'redhat',
                product,
                majorVersion: (version ? version.split('.')[0] : 'all'),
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
        }
        catch (error) {
            logger_1.logger.error({ error: error.message, product }, 'Failed to fetch Red Hat EOL info');
            const rhelEOLDates = {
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
                majorVersion: majorVersion,
                eolDate,
                eoslDate: new Date(eolDate.getTime() + 365 * 24 * 60 * 60 * 1000),
                latestMajor: '9',
                latestMajorEol: new Date('2032-05-31'),
                sourceUrl: 'https://access.redhat.com/support/policy/updates/errata',
                fetchedAt: now,
            };
        }
    }
    async fetchReleaseNotes(releaseId) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/releases/${releaseId}`);
            return {
                text: response.data.text || `Red Hat Release Notes for ${releaseId}`,
                referenceUrl: response.data.url || `https://access.redhat.com/releases/${releaseId}`,
            };
        }
        catch (error) {
            logger_1.logger.warn({ error: error.message, releaseId }, 'RedHat release notes API failed, using fallback');
            return {
                text: `Red Hat Release Notes for ${releaseId}\nThis is fallback data when the API is unavailable.`,
                referenceUrl: `https://access.redhat.com/releases/${releaseId}`,
            };
        }
    }
}
exports.RedHatConnector = RedHatConnector;
//# sourceMappingURL=redhat.js.map