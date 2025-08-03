import mongoose, { Document, Schema } from 'mongoose';

export interface IVersionState extends Document {
  applicationId: string;
  reportedVersion: string;
  currentPatchVersion: string;
  source: string;
  method: 'manual' | 'bulk' | 'offlineUpload' | 'agent';
  observedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const VersionStateSchema = new Schema<IVersionState>(
  {
    applicationId: {
      type: String,
      required: true,
    },
    reportedVersion: {
      type: String,
      required: true,
    },
    currentPatchVersion: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      required: true,
    },
    method: {
      type: String,
      enum: ['manual', 'bulk', 'offlineUpload', 'agent'],
      required: true,
    },
    observedAt: {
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
VersionStateSchema.index({ applicationId: 1 });
VersionStateSchema.index({ method: 1 });
VersionStateSchema.index({ observedAt: -1 });

export const VersionState = mongoose.model<IVersionState>('VersionState', VersionStateSchema); 