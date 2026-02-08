import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import type { Context } from "hono";
import type { AppConfigService } from "../config/appconfig.service";
import { HttpError, ValidationError } from "./web.error";
import { ZodError } from "zod";

export class WebService {
  public app: Hono;

  constructor(private readonly config: AppConfigService) {
    this.app = new Hono();
    this.setupErrorHandler();
    this.setupDefaultRoutes();
  }

  /**
   * Setup global error handler
   */
  private setupErrorHandler(): void {
    this.app.onError((err, c) => {
      console.error(`Error: ${err.message}`, err);

      if (err instanceof ValidationError) {
        return c.json(
          { error: err.message, detail: err.detail },
          err.statusCode,
        );
      }

      if (err instanceof HttpError) {
        return c.json({ error: err.message }, err.statusCode);
      }

      return c.json({ error: "Internal Server Error" }, 500);
    });
  }

  /**
   * Setup default health check and info routes
   */
  private setupDefaultRoutes(): void {
    // Health check endpoint
    this.app.get("/health", (c: Context) => {
      return c.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      });
    });
  }

  start(): void {
    Bun.serve({
      port: this.config.app.port,
      fetch: this.app.fetch,
    });

    console.log(`Server running at http://localhost:${this.config.app.port}`);
  }
}

// Custom Zod error formatter
export const zodErrorHook = (result: any, c: any) => {
  if (!result.success && result.error instanceof ZodError) {
    throw new ValidationError(
      (<ZodError>result.error).issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
};
