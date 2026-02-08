import type { DBService } from "../db/db.service";
import { bookingsTable, type Booking } from "../db/schema";
import { between, gte, and, lt, DrizzleQueryError } from "drizzle-orm";
import pg from "pg";
import {
  BookingConstraintViolatedError,
  UserConstraintViolatedError,
} from "./bookings.error";

export class BookingsRepository {
  constructor(private readonly dbService: DBService) {}

  async getSlots(date: Date): Promise<Booking[]> {
    return await this.dbService.db
      .select()
      .from(bookingsTable)
      .where(
        and(
          gte(bookingsTable.slot, new Date(date.setHours(0, 0, 0, 0))),
          lt(bookingsTable.slot, new Date(date.setHours(23, 59, 59, 999))),
        ),
      );
  }

  async bookSlot(userId: string, slot: Date): Promise<Booking> {
    try {
      const [book] = await this.dbService.db
        .insert(bookingsTable)
        .values({ userId, slot })
        .returning();

      return book!;
    } catch (error: any) {
      if (
        error instanceof DrizzleQueryError &&
        error.cause instanceof pg.DatabaseError
      ) {
        if (error.cause.code == "23505") {
          throw new BookingConstraintViolatedError();
        }

        if (error.cause.code === "23503" || error.cause.code === "22P02") {
          throw new UserConstraintViolatedError();
        }
      }

      throw error;
    }
  }
}
