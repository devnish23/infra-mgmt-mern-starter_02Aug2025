import mongoose, { Document } from 'mongoose';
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
export declare const AutofixRun: mongoose.Model<IAutofixRun, {}, {}, {}, mongoose.Document<unknown, {}, IAutofixRun, {}, {}> & IAutofixRun & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=AutofixRun.d.ts.map