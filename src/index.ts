import { WebService } from "./web/web.service";
import { AppConfigService } from "./config/appconfig.service";
import { DBService } from "./db/db.service";
import { BookingsController } from "./bookings/bookings.controller";
import { BookingsService } from "./bookings/bookings.service";
import { BookingsRepository } from "./bookings/bookings.repository";

(() => {
  try {
    //should use DI tools
    const config = new AppConfigService();
    const webService = new WebService(config);
    const dbService = new DBService(config);
    new BookingsController(
      webService,
      new BookingsService(new BookingsRepository(dbService)),
    ).register();

    webService.start();
    const shutdown = async () => {
      try {
        await dbService.close();
        process.exit(0);
      } catch (error) {
        console.error("Error during shutdown:", error);
        process.exit(1);
      }
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    process.exit(1);
  }
})();
