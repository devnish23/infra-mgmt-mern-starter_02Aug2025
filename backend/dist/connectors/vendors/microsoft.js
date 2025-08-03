"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MicrosoftConnector = void 0;
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../../lib/logger");
class MicrosoftConnector {
    baseUrl = 'https://api.microsoft.com';
    getVendorKey() {
        return 'microsoft';
    }
    getDisplayName() {
        return 'Microsoft';
    }
    async fetchLatestPatch(product, version) {
        try {
            const params = { product };
            if (version) {
                params['version'] = version;
            }
            const response = await axios_1.default.get(`${this.baseUrl}/security/updates`, { params });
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
        }
        catch (error) {
            logger_1.logger.warn({ error: error.message, product }, 'Microsoft API failed, using fallback data');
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
    async fetchEolInfo(product, version) {
        try {
            const params = { product };
            if (version) {
                params['version'] = version;
            }
            const response = await axios_1.default.get(`${this.baseUrl}/lifecycle`, { params });
            const now = new Date();
            const result = {
                vendorKey: 'microsoft',
                product,
                majorVersion: (version ? version.split('.')[0] : 'all'),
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
        }
        catch (error) {
            logger_1.logger.error({ error: error.message, product }, 'Failed to fetch Microsoft EOL info');
            const windowsEOLDates = {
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
                majorVersion: majorVersion,
                eolDate,
                eoslDate: new Date(eolDate.getTime() + 365 * 24 * 60 * 60 * 1000),
                latestMajor: '2022',
                latestMajorEol: new Date('2031-10-14'),
                sourceUrl: 'https://docs.microsoft.com/lifecycle',
                fetchedAt: now,
            };
        }
    }
    async fetchReleaseNotes(releaseId) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/releases/${releaseId}`);
            return {
                text: response.data.text || `Microsoft Release Notes for ${releaseId}`,
                referenceUrl: response.data.url || `https://msrc.microsoft.com/releases/${releaseId}`,
            };
        }
        catch (error) {
            logger_1.logger.warn({ error: error.message, releaseId }, 'Microsoft release notes API failed, using fallback');
            return {
                text: `Microsoft Release Notes for ${releaseId}\nThis is fallback data when the API is unavailable.`,
                referenceUrl: `https://api.microsoft.com/releases/${releaseId}`,
            };
        }
    }
}
exports.MicrosoftConnector = MicrosoftConnector;
//# sourceMappingURL=microsoft.js.map