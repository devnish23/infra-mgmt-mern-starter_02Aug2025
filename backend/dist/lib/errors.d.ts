export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly requestId: string | undefined;
    constructor(message: string, statusCode?: number, code?: string, requestId?: string);
}
export declare class ValidationError extends AppError {
    constructor(message: string, requestId?: string);
}
export declare class NotFoundError extends AppError {
    constructor(resource: string, requestId?: string);
}
export declare class UnauthorizedError extends AppError {
    constructor(message?: string, requestId?: string);
}
export declare class ForbiddenError extends AppError {
    constructor(message?: string, requestId?: string);
}
export declare class ConflictError extends AppError {
    constructor(message: string, requestId?: string);
}
export declare const errorHandler: (err: any, req: any, res: any, _next: any) => any;
//# sourceMappingURL=errors.d.ts.map