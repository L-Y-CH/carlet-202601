import { config } from "dotenv";
import type { App, DBConnection } from "./appconfig.type";

export class AppConfigService {
  constructor() {
    config();
  }

  get db(): DBConnection {
    return {
      url: process.env.DB_URL || "",
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || "",
      password: process.env.DB_PW || "",
      dbName: process.env.DB_DATABASE || "",
    };
  }

  get app(): App {
    return {
      domain: process.env.APP_DOMAIN || "",
      port: Number(process.env.APP_PORT) || 3000,
      env: process.env.ENV || "",
    };
  }
}
