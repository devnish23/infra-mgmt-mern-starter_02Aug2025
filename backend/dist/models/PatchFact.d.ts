import mongoose, { Document } from 'mongoose';
export interface IPatchFact extends Document {
    applicationId: string;
    source: string;
    vendorKey: string;
    releaseId: string;
    releaseDate: Date;
    patchType: 'CVE' | 'Bugfix' | 'Function';
    affectedProducts: string[];
    cves: string[];
    current: boolean;
    referenceUrl: string;
    fetchedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare const PatchFact: mongoose.Model<IPatchFact, {}, {}, {}, mongoose.Document<unknown, {}, IPatchFact, {}, {}> & IPatchFact & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=PatchFact.d.ts.map