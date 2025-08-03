import mongoose, { Document, Schema } from 'mongoose';

export interface IPatchFact extends Document {
  applicationId: string;
  source: string;
  vendorKey: string;
  releaseId: string;
  releaseDate: Date;
  patchType: 'CVE' | 'Bugfix' | 'Function';
  affectedProducts: string[];
  cves: string[];
  current: boolean;
  referenceUrl: string;
  fetchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PatchFactSchema = new Schema<IPatchFact>(
  {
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
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
PatchFactSchema.index({ applicationId: 1 });
PatchFactSchema.index({ vendorKey: 1 });
PatchFactSchema.index({ current: 1 });
PatchFactSchema.index({ releaseDate: -1 });
PatchFactSchema.index({ fetchedAt: -1 });
PatchFactSchema.index({ patchType: 1 });

export const PatchFact = mongoose.model<IPatchFact>('PatchFact', PatchFactSchema); 