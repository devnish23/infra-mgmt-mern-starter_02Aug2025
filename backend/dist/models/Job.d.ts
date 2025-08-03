import mongoose, { Document } from 'mongoose';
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
export declare const Job: mongoose.Model<IJob, {}, {}, {}, mongoose.Document<unknown, {}, IJob, {}, {}> & IJob & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Job.d.ts.map