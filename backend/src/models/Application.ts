import mongoose, { Document, Schema } from 'mongoose';

export interface IApplication extends Document {
  projectId: string;
  vendorKey: string;
  name: string;
  product: string;
  version: string;
  env: 'prod' | 'nonprod' | 'lab';
  hostname?: string;
  os?: string;
  status?: 'active' | 'inactive' | 'deprecated';
  lastSeen?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    projectId: {
      type: String,
      required: false,
      default: 'default-project',
    },
    vendorKey: {
      type: String,
      required: true,
      enum: ['redhat', 'vmware', 'veritas', 'trellix', 'tenable', 'solarwinds'],
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    product: {
      type: String,
      required: true,
      trim: true,
    },
    version: {
      type: String,
      required: true,
      trim: true,
    },
    env: {
      type: String,
      enum: ['prod', 'nonprod', 'lab'],
      default: 'nonprod',
    },
    hostname: {
      type: String,
      trim: true,
    },
    os: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'deprecated'],
      default: 'active',
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
ApplicationSchema.index({ projectId: 1 });
ApplicationSchema.index({ vendorKey: 1 });
ApplicationSchema.index({ product: 1 });
ApplicationSchema.index({ env: 1 });
ApplicationSchema.index({ createdAt: -1 });

export const Application = mongoose.model<IApplication>('Application', ApplicationSchema); 