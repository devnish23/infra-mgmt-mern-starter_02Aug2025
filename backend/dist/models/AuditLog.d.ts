import mongoose, { Document } from 'mongoose';
export interface IAuditLog extends Document {
    actor: string;
    action: string;
    resourceType: string;
    resourceId: string;
    diff?: Record<string, any>;
    createdAt: Date;
}
export declare const AuditLog: mongoose.Model<IAuditLog, {}, {}, {}, mongoose.Document<unknown, {}, IAuditLog, {}, {}> & IAuditLog & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=AuditLog.d.ts.map