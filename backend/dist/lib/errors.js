"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.ConflictError = exports.ForbiddenError = exports.UnauthorizedError = exports.NotFoundError = exports.ValidationError = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    code;
    requestId;
    constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', requestId) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.requestId = requestId;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
class ValidationError extends AppError {
    constructor(message, requestId) {
        super(message, 400, 'VALIDATION_ERROR', requestId);
    }
}
exports.ValidationError = ValidationError;
class NotFoundError extends AppError {
    constructor(resource, requestId) {
        super(`${resource} not found`, 404, 'NOT_FOUND', requestId);
    }
}
exports.NotFoundError = NotFoundError;
class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized', requestId) {
        super(message, 401, 'UNAUTHORIZED', requestId);
    }
}
exports.UnauthorizedError = UnauthorizedError;
class ForbiddenError extends AppError {
    constructor(message = 'Forbidden', requestId) {
        super(message, 403, 'FORBIDDEN', requestId);
    }
}
exports.ForbiddenError = ForbiddenError;
class ConflictError extends AppError {
    constructor(message, requestId) {
        super(message, 409, 'CONFLICT', requestId);
    }
}
exports.ConflictError = ConflictError;
const errorHandler = (err, req, res, _next) => {
    const requestId = req.requestId;
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: {
                code: err.code,
                message: err.message,
                requestId,
            },
        });
    }
    if (err.name === 'ValidationError') {
        const validationError = new ValidationError(Object.values(err.errors).map((e) => e.message).join(', '), requestId);
        return res.status(validationError.statusCode).json({
            error: {
                code: validationError.code,
                message: validationError.message,
                requestId,
            },
        });
    }
    if (err.code === 11000) {
        const conflictError = new ConflictError('Resource already exists', requestId);
        return res.status(conflictError.statusCode).json({
            error: {
                code: conflictError.code,
                message: conflictError.message,
                requestId,
            },
        });
    }
    const internalError = new AppError('Internal server error', 500, 'INTERNAL_ERROR', requestId);
    return res.status(internalError.statusCode).json({
        error: {
            code: internalError.code,
            message: internalError.message,
            requestId,
        },
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errors.js.map