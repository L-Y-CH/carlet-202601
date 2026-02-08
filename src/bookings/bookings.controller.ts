import type { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { zodErrorHook, type WebService } from "../web/web.service";
import type { BookingsService } from "./bookings.service";
import {
  getValidSlotsSchema,
  createBookingSchema,
  type GetValidSlotsResponse,
  type CreateBookingResponse,
} from "./bookings.dto";
import { BookingRouter } from "./bookings.consts";
import { ZodError } from "zod";

export class BookingsController {
  constructor(
    private readonly webService: WebService,
    private readonly bookingsService: BookingsService,
  ) {}

  register() {
    this.getValidSlots(this.webService.app);
    this.postBook(this.webService.app);
  }

  getValidSlots(app: Hono) {
    app.get(
      BookingRouter.SLOTS,
      zValidator("query", getValidSlotsSchema, zodErrorHook),
      async (c) => {
        const { date } = c.req.valid("query");

        return c.json<GetValidSlotsResponse>({
          available_times: (
            await this.bookingsService.getValidSlots(new Date(date))
          ).map((slot) => {
            const hours = slot.getHours().toString().padStart(2, "0");
            const minutes = slot.getMinutes().toString().padStart(2, "0");
            return `${hours}:${minutes}`;
          }),
        });
      },
    );
  }

  postBook(app: Hono) {
    app.post(
      BookingRouter.BOOKINGS,
      zValidator("json", createBookingSchema, zodErrorHook),
      async (c) => {
        const { user_id, date, time } = c.req.valid("json");

        return c.json<CreateBookingResponse>({
          booking_id: await this.bookingsService.bookSlot(
            user_id,
            new Date(`${date} ${time}`),
          ),
        });
      },
    );
  }
}
