import mongoose, { Document } from 'mongoose';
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
export declare const EolFact: mongoose.Model<IEolFact, {}, {}, {}, mongoose.Document<unknown, {}, IEolFact, {}, {}> & IEolFact & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=EolFact.d.ts.map