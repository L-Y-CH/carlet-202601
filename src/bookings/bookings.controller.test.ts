import { describe, expect, it, mock, beforeEach, spyOn } from "bun:test";
import { Hono } from "hono";
import { BookingsController } from "./bookings.controller";
import type { BookingsService } from "./bookings.service";
import { WebService } from "../web/web.service";
import {
  OutOfServiceHourError,
  SlotOccupiedError,
  UserNotFoundError,
} from "./bookings.error";
import { AppConfigService } from "../config/appconfig.service";

describe("BookingsController", () => {
  let app: Hono;
  let webService: WebService;
  let mockBookingsService: BookingsService;
  let controller: BookingsController;

  beforeEach(() => {
    webService = new WebService(new AppConfigService());
    app = webService.app;
    mockBookingsService = {
      getValidSlots: mock(),
      bookSlot: mock(),
    } as unknown as BookingsService;

    const controller = new BookingsController(webService, mockBookingsService);
    controller.register();
  });

  describe("GET /slots", () => {
    it("should return available time slots", async () => {
      spyOn(mockBookingsService, "getValidSlots").mockResolvedValueOnce([
        new Date("2026-02-10T09:00:00"),
        new Date("2026-02-10T10:00:00"),
        new Date("2026-02-10T11:00:00"),
      ]);

      const res = await app.request("/slots?date=2026-02-10");
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json).toEqual({
        available_times: ["09:00", "10:00", "11:00"],
      });

      expect(mockBookingsService.getValidSlots).toHaveBeenCalled();
    });

    it("should return 400 for invalid date format", async () => {
      const res = await app.request("/slots?date=invalid-date");
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json).toHaveProperty("error");
    });

    it("should return 400 for missing date parameter", async () => {
      const res = await app.request("/slots");
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json).toHaveProperty("error");
    });
  });

  describe("POST /bookings", () => {
    it("should create a booking successfully", async () => {
      mockBookingsService.bookSlot = mock(() => Promise.resolve("booking-123"));

      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user-1",
          date: "2026-02-10",
          time: "10:00",
        }),
      });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json).toEqual({
        booking_id: "booking-123",
      });
      expect(mockBookingsService.bookSlot).toHaveBeenCalledWith(
        "user-1",
        new Date("2026-02-10 10:00"),
      );
    });

    it("should return 400 for invalid date format", async () => {
      const controller = new BookingsController(
        webService,
        mockBookingsService,
      );
      controller.register();

      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user-1",
          date: "invalid",
          time: "10:00",
        }),
      });
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json).toHaveProperty("error");
    });

    it("should return 400 for invalid time format", async () => {
      const controller = new BookingsController(
        webService,
        mockBookingsService,
      );
      controller.register();

      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user-1",
          date: "2026-02-10",
          time: "10:30", // Only :00 times are valid
        }),
      });
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json).toHaveProperty("error");
    });

    it("should return 400 for missing user_id", async () => {
      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: "2026-02-10",
          time: "10:00",
        }),
      });
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json).toHaveProperty("error");
    });

    it("should handle OutOfServiceHourError", async () => {
      mockBookingsService.bookSlot = mock(() => {
        throw new OutOfServiceHourError();
      });

      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user-1",
          date: "2026-02-10",
          time: "08:00", // Before service hours
        }),
      });

      expect(res.status).toBe(400);
    });

    it("should handle SlotOccupiedError", async () => {
      spyOn(mockBookingsService, "bookSlot").mockRejectedValueOnce(
        new SlotOccupiedError(),
      );

      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user-1",
          date: "2026-02-10",
          time: "10:00",
        }),
      });

      expect(res.status).toBe(400);
    });

    it("should handle UserNotFoundError", async () => {
      spyOn(mockBookingsService, "bookSlot").mockRejectedValueOnce(
        new UserNotFoundError(),
      );

      const res = await app.request("/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "non-existent",
          date: "2026-02-10",
          time: "10:00",
        }),
      });

      expect(res.status).toBe(400);
    });
  });
});
