import mongoose, { Document, Schema } from 'mongoose';

export interface IJobStats {
  processed: number;
  errors: number;
  duration: number;
}

export interface IJob extends Document {
  type: string;
  status: 'active' | 'paused' | 'error';
  cron?: string;
  lastRunAt?: Date;
  nextRunAt?: Date;
  stats: IJobStats;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobStatsSchema = new Schema<IJobStats>(
  {
    processed: {
      type: Number,
      default: 0,
      min: 0,
    },
    errors: {
      type: Number,
      default: 0,
      min: 0,
    },
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const JobSchema = new Schema<IJob>(
  {
    type: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'error'],
      default: 'active',
    },
    cron: {
      type: String,
    },
    lastRunAt: {
      type: Date,
    },
    nextRunAt: {
      type: Date,
    },
    stats: {
      type: JobStatsSchema,
      default: () => ({
        processed: 0,
        errors: 0,
        duration: 0,
      }),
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
JobSchema.index({ type: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ nextRunAt: 1 });

export const Job = mongoose.model<IJob>('Job', JobSchema); 