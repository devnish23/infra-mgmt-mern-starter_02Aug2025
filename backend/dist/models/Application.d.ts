import mongoose, { Document } from 'mongoose';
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
export declare const Application: mongoose.Model<IApplication, {}, {}, {}, mongoose.Document<unknown, {}, IApplication, {}, {}> & IApplication & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Application.d.ts.map