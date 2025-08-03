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
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScanRun = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const SeverityCountsSchema = new mongoose_1.Schema({
    critical: {
        type: Number,
        default: 0,
        min: 0,
    },
    high: {
        type: Number,
        default: 0,
        min: 0,
    },
    medium: {
        type: Number,
        default: 0,
        min: 0,
    },
    low: {
        type: Number,
        default: 0,
        min: 0,
    },
}, { _id: false });
const ScanRunSchema = new mongoose_1.Schema({
    applicationId: {
        type: String,
        required: true,
    },
    method: {
        type: String,
        required: true,
    },
    scope: {
        type: String,
        required: true,
    },
    findingsSummary: {
        type: String,
        required: true,
    },
    severityCounts: {
        type: SeverityCountsSchema,
        default: () => ({
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
        }),
    },
    artifacts: {
        type: [{
                type: {
                    type: String,
                    required: true,
                },
                url: {
                    type: String,
                    required: true,
                },
                sha256: {
                    type: String,
                    required: true,
                },
            }],
        default: [],
    },
    status: {
        type: String,
        enum: ['pending', 'running', 'completed', 'failed'],
        default: 'pending',
        required: true,
    },
    startedAt: {
        type: Date,
        required: true,
    },
    completedAt: {
        type: Date,
    },
    results: {
        vulnerabilitiesFound: {
            type: Number,
            default: 0,
        },
        criticalIssues: {
            type: Number,
            default: 0,
        },
    },
    error: {
        type: String,
    },
}, {
    timestamps: true,
});
ScanRunSchema.index({ applicationId: 1 });
ScanRunSchema.index({ method: 1 });
ScanRunSchema.index({ finishedAt: -1 });
exports.ScanRun = mongoose_1.default.model('ScanRun', ScanRunSchema);
//# sourceMappingURL=ScanRun.js.map