import mongoose, { Document } from 'mongoose';
export interface IVersionState extends Document {
    applicationId: string;
    reportedVersion: string;
    currentPatchVersion: string;
    source: string;
    method: 'manual' | 'bulk' | 'offlineUpload' | 'agent';
    observedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare const VersionState: mongoose.Model<IVersionState, {}, {}, {}, mongoose.Document<unknown, {}, IVersionState, {}, {}> & IVersionState & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=VersionState.d.ts.map