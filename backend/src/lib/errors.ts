export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly requestId: string | undefined;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    requestId?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.requestId = requestId;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, requestId?: string) {
    super(message, 400, 'VALIDATION_ERROR', requestId);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, requestId?: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND', requestId);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized', requestId?: string) {
    super(message, 401, 'UNAUTHORIZED', requestId);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden', requestId?: string) {
    super(message, 403, 'FORBIDDEN', requestId);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, requestId?: string) {
    super(message, 409, 'CONFLICT', requestId);
  }
}

export const errorHandler = (err: any, req: any, res: any, _next: any) => {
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

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const validationError = new ValidationError(
      Object.values(err.errors).map((e: any) => e.message).join(', '),
      requestId
    );
    return res.status(validationError.statusCode).json({
      error: {
        code: validationError.code,
        message: validationError.message,
        requestId,
      },
    });
  }

  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    const conflictError = new ConflictError(
      'Resource already exists',
      requestId
    );
    return res.status(conflictError.statusCode).json({
      error: {
        code: conflictError.code,
        message: conflictError.message,
        requestId,
      },
    });
  }

  // Default error
  const internalError = new AppError(
    'Internal server error',
    500,
    'INTERNAL_ERROR',
    requestId
  );

  return res.status(internalError.statusCode).json({
    error: {
      code: internalError.code,
      message: internalError.message,
      requestId,
    },
  });
}; 