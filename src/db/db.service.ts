import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { AppConfigService } from "../config/appconfig.service";

export class DBService {
  private pool: Pool;
  public db: ReturnType<typeof drizzle<typeof schema>>;

  constructor(private readonly config: AppConfigService) {
    this.pool = new Pool({
      connectionString: config.db.url,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.db = drizzle(this.pool, {
      schema,
      logger: this.config.app.env === "dev",
    });
  }

  public async close(): Promise<void> {
    await this.pool.end();
  }
}
