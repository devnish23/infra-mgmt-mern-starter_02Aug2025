import mongoose, { Document, Schema } from 'mongoose';

export interface IAutofixAction {
  type: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  details?: string;
}

export interface IAutofixRun extends Document {
  sourceRunId: string;
  applicationId: string;
  plan: string;
  actions: IAutofixAction[];
  outcome: 'success' | 'partial' | 'failed';
  logs: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AutofixActionSchema = new Schema<IAutofixAction>(
  {
    type: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    details: {
      type: String,
    },
  },
  { _id: false }
);

const AutofixRunSchema = new Schema<IAutofixRun>(
  {
    sourceRunId: {
      type: String,
      required: true,
    },
    applicationId: {
      type: String,
      required: true,
    },
    plan: {
      type: String,
      required: true,
    },
    actions: {
      type: [AutofixActionSchema],
      default: [],
    },
    outcome: {
      type: String,
      enum: ['success', 'partial', 'failed'],
      required: true,
    },
    logs: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
AutofixRunSchema.index({ sourceRunId: 1 });
AutofixRunSchema.index({ applicationId: 1 });
AutofixRunSchema.index({ outcome: 1 });
AutofixRunSchema.index({ createdAt: -1 });

export const AutofixRun = mongoose.model<IAutofixRun>('AutofixRun', AutofixRunSchema); 