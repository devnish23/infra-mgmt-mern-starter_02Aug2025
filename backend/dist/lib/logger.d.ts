import pino from 'pino';
export declare const logger: import("pino").Logger<never>;
export interface LogContext {
    component: string;
    jobId?: string;
    projectId?: string;
    applicationId?: string;
    requestId?: string;
}
export declare const createLogger: (context: LogContext) => pino.Logger<never>;
export declare const logRequest: (req: any, _res: any, next: any) => void;
//# sourceMappingURL=logger.d.ts.map