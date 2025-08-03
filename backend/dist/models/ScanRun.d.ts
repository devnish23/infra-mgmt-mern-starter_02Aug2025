import mongoose, { Document } from 'mongoose';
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
export declare const ScanRun: mongoose.Model<IScanRun, {}, {}, {}, mongoose.Document<unknown, {}, IScanRun, {}, {}> & IScanRun & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=ScanRun.d.ts.map