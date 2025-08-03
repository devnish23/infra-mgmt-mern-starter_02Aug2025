import mongoose, { Document, Schema } from 'mongoose';

export interface IArtifact {
  type: string;
  url: string;
  sha256: string;
}

export interface IHardenRun extends Document {
  applicationId: string;
  benchmark: 'CIS';
  profile: string;
  score: number;
  total: number;
  passed: number;
  failed: number;
  warnings: number;
  artifacts: IArtifact[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: Date;
  completedAt?: Date;
  results?: {
    checksPerformed?: number;
    checksPassed?: number;
    checksFailed?: number;
    remediationsApplied?: number;
  };
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ArtifactSchema = new Schema<IArtifact>(
  {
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
  },
  { _id: false }
);

const HardenRunSchema = new Schema<IHardenRun>(
  {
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
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
HardenRunSchema.index({ applicationId: 1 });
HardenRunSchema.index({ benchmark: 1 });
HardenRunSchema.index({ score: -1 });
HardenRunSchema.index({ completedAt: -1 });

export const HardenRun = mongoose.model<IHardenRun>('HardenRun', HardenRunSchema); 