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
exports.HardenRun = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ArtifactSchema = new mongoose_1.Schema({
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
}, { _id: false });
const HardenRunSchema = new mongoose_1.Schema({
    applicationId: {
        type: String,
        required: true,
    },
    benchmark: {
        type: String,
        enum: ['CIS'],
        default: 'CIS',
    },
    profile: {
        type: String,
        required: true,
    },
    score: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    passed: {
        type: Number,
        required: true,
        min: 0,
    },
    failed: {
        type: Number,
        required: true,
        min: 0,
    },
    warnings: {
        type: Number,
        default: 0,
        min: 0,
    },
    artifacts: {
        type: [ArtifactSchema],
        default: [],
    },
    status: {
        type: String,
        enum: ['pending', 'running', 'completed', 'failed'],
        default: 'pending',
    },
    startedAt: {
        type: Date,
        required: true,
    },
    completedAt: {
        type: Date,
    },
    results: {
        checksPerformed: Number,
        checksPassed: Number,
        checksFailed: Number,
        remediationsApplied: Number,
    },
    error: {
        type: String,
    },
}, {
    timestamps: true,
});
HardenRunSchema.index({ applicationId: 1 });
HardenRunSchema.index({ benchmark: 1 });
HardenRunSchema.index({ score: -1 });
HardenRunSchema.index({ completedAt: -1 });
exports.HardenRun = mongoose_1.default.model('HardenRun', HardenRunSchema);
//# sourceMappingURL=HardenRun.js.map