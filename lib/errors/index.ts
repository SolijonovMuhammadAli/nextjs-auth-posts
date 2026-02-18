// ==========================================
// CUSTOM ERROR CLASSES
// ==========================================

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(message: string, fieldErrors?: Record<string, string[]>) {
    super(message, 400);
    this.fieldErrors = fieldErrors;
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(message, 429);
  }
}

// ==========================================
// ERROR HANDLER UTILITY
// ==========================================

export function handleActionError(error: unknown): {
  error: string;
  fieldErrors?: Record<string, string[]>;
} {
  if (error instanceof ValidationError) {
    return { error: error.message, fieldErrors: error.fieldErrors };
  }

  if (error instanceof AppError) {
    return { error: error.message };
  }

  if (error instanceof Error) {
    // Don't leak internal error details in production
    if (process.env.NODE_ENV === 'production') {
      return { error: 'An unexpected error occurred' };
    }
    return { error: error.message };
  }

  return { error: 'An unexpected error occurred' };
}
