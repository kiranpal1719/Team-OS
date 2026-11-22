export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad request") {
    super(message, 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Login karna zaroori hai") {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Is action ki permission nahi hai") {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource nahi mila") {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Already exist karta hai") {
    super(message, 409);
  }
}