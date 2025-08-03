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
exports.PatchFact = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const PatchFactSchema = new mongoose_1.Schema({
    applicationId: {
        type: String,
        required: true,
    },
    source: {
        type: String,
        required: true,
    },
    vendorKey: {
        type: String,
        required: true,
    },
    releaseId: {
        type: String,
        required: true,
    },
    releaseDate: {
        type: Date,
        required: true,
    },
    patchType: {
        type: String,
        enum: ['CVE', 'Bugfix', 'Function'],
        required: true,
    },
    affectedProducts: {
        type: [String],
        default: [],
    },
    cves: {
        type: [String],
        default: [],
    },
    current: {
        type: Boolean,
        default: false,
    },
    referenceUrl: {
        type: String,
        required: true,
    },
    fetchedAt: {
        type: Date,
        required: true,
        default: Date.now,
    },
}, {
    timestamps: true,
});
PatchFactSchema.index({ applicationId: 1 });
PatchFactSchema.index({ vendorKey: 1 });
PatchFactSchema.index({ current: 1 });
PatchFactSchema.index({ releaseDate: -1 });
PatchFactSchema.index({ fetchedAt: -1 });
PatchFactSchema.index({ patchType: 1 });
exports.PatchFact = mongoose_1.default.model('PatchFact', PatchFactSchema);
//# sourceMappingURL=PatchFact.js.map