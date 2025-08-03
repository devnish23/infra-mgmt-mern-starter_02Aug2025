import mongoose, { Document, Schema } from 'mongoose';

export interface IArtifact {
  type: string;
  url: string;
  sha256: string;
}

export interface ISeverityCounts {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface IScanRun extends Document {
  applicationId: string;
  method: string;
  scope: string;
  findingsSummary: string;
  severityCounts: ISeverityCounts;
  artifacts: IArtifact[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: Date;
  completedAt?: Date;
  results?: {
    vulnerabilitiesFound?: number;
    criticalIssues?: number;
  };
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SeverityCountsSchema = new Schema<ISeverityCounts>(
  {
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
  },
  { _id: false }
);

const ScanRunSchema = new Schema<IScanRun>(
  {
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
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
ScanRunSchema.index({ applicationId: 1 });
ScanRunSchema.index({ method: 1 });
ScanRunSchema.index({ finishedAt: -1 });

export const ScanRun = mongoose.model<IScanRun>('ScanRun', ScanRunSchema); 