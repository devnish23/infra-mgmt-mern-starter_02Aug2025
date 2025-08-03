import mongoose, { Document, Schema } from 'mongoose';

export interface IEolFact extends Document {
  vendorKey: string;
  product: string;
  majorVersion: string;
  eolDate: Date;
  eoslDate: Date;
  latestMajor: string;
  latestMajorEol: Date;
  sourceUrl: string;
  fetchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EolFactSchema = new Schema<IEolFact>(
  {
    vendorKey: {
      type: String,
      required: true,
    },
    product: {
      type: String,
      required: true,
    },
    majorVersion: {
      type: String,
      required: true,
    },
    eolDate: {
      type: Date,
      required: true,
    },
    eoslDate: {
      type: Date,
      required: true,
    },
    latestMajor: {
      type: String,
      required: true,
    },
    latestMajorEol: {
      type: Date,
      required: true,
    },
    sourceUrl: {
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
EolFactSchema.index({ vendorKey: 1 });
EolFactSchema.index({ product: 1 });
EolFactSchema.index({ majorVersion: 1 });
EolFactSchema.index({ eolDate: 1 });
EolFactSchema.index({ fetchedAt: -1 });

export const EolFact = mongoose.model<IEolFact>('EolFact', EolFactSchema); 