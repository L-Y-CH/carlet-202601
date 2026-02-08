import type { ContentfulStatusCode } from "hono/utils/http-status";

export class HttpError extends Error {
  constructor(
    public statusCode: ContentfulStatusCode,
    message: string,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string = "Bad Request") {
    super(400, message);
  }
}

export class ValidationError extends BadRequestError {
  constructor(public detail: { message: string; field: string }[]) {
    super(`Validation failed`);
  }
}

export class InternalServerError extends HttpError {
  constructor(message: string = "Internal Server Error") {
    super(500, message);
  }
}
