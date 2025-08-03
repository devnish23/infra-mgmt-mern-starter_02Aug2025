import mongoose, { Document } from 'mongoose';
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
export declare const HardenRun: mongoose.Model<IHardenRun, {}, {}, {}, mongoose.Document<unknown, {}, IHardenRun, {}, {}> & IHardenRun & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=HardenRun.d.ts.map