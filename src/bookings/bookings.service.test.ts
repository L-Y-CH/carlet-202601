import { describe, expect, it, mock } from "bun:test";
import { ServiceHours } from "./bookings.consts";
import {
  OutOfServiceHourError,
  SlotOccupiedError,
  UserNotFoundError,
} from "./bookings.error";
import type { BookingsRepository } from "./bookings.repository";
import { BookingsService } from "./bookings.service";
import type { Booking } from "../db/schema";

// Helper to create a mock booking
const createMockBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: "booking-id",
  userId: "user-id",
  slot: new Date(),
  status: "confirmed" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe("BookingsService", () => {
  describe("getValidSlots", () => {
    it("should return all available slots when no bookings exist", async () => {
      const mockRepository = {
        getSlots: mock(() => Promise.resolve([])),
        bookSlot: mock(),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const date = new Date("2026-02-10");
      const slots = await service.getValidSlots(date);

      expect(mockRepository.getSlots).toHaveBeenCalledWith(date);
      expect(slots).toHaveLength(ServiceHours[1] - ServiceHours[0]);
    });

    it("should exclude occupied slots from available slots", async () => {
      const occupiedSlot = new Date("2026-02-10T10:00:00");
      const mockRepository = {
        getSlots: mock(() =>
          Promise.resolve([
            createMockBooking({
              id: "booking-1",
              userId: "user-1",
              slot: occupiedSlot,
            }),
          ]),
        ),
        bookSlot: mock(),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const date = new Date("2026-02-10");
      const slots = await service.getValidSlots(date);

      expect(slots).toHaveLength(ServiceHours[1] - ServiceHours[0] - 1);
      expect(slots.some((slot) => slot.getHours() === 10)).toBe(false);
    });

    it("should handle multiple occupied slots", async () => {
      const mockRepository = {
        getSlots: mock(() =>
          Promise.resolve([
            createMockBooking({
              id: "booking-1",
              userId: "user-1",
              slot: new Date("2026-02-10T09:00:00"),
            }),
            createMockBooking({
              id: "booking-2",
              userId: "user-2",
              slot: new Date("2026-02-10T14:00:00"),
            }),
            createMockBooking({
              id: "booking-3",
              userId: "user-3",
              slot: new Date("2026-02-10T16:00:00"),
            }),
          ]),
        ),
        bookSlot: mock(),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const date = new Date("2026-02-10");
      const slots = await service.getValidSlots(date);

      expect(slots).toHaveLength(ServiceHours[1] - ServiceHours[0] - 3);
      expect(slots.some((slot) => slot.getHours() === 9)).toBe(false);
      expect(slots.some((slot) => slot.getHours() === 14)).toBe(false);
      expect(slots.some((slot) => slot.getHours() === 16)).toBe(false);
    });
  });

  describe("bookSlot", () => {
    it("should successfully book a slot within service hours", async () => {
      const mockRepository = {
        getSlots: mock(),
        bookSlot: mock(() =>
          Promise.resolve(
            createMockBooking({
              id: "booking-123",
              userId: "user-1",
              slot: new Date("2026-02-10T10:00:00"),
            }),
          ),
        ),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const slot = new Date("2026-02-10T10:00:00");
      const bookingId = await service.bookSlot("user-1", slot);

      expect(bookingId).toBe("booking-123");
      expect(mockRepository.bookSlot).toHaveBeenCalledWith("user-1", slot);
    });

    it("should throw OutOfServiceHourError for slot before service hours", async () => {
      const mockRepository = {
        getSlots: mock(),
        bookSlot: mock(),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const slot = new Date("2026-02-10T08:00:00"); // Before 9 AM

      expect(service.bookSlot("user-1", slot)).rejects.toThrow(
        OutOfServiceHourError,
      );
    });

    it("should throw OutOfServiceHourError for slot after service hours", async () => {
      const mockRepository = {
        getSlots: mock(),
        bookSlot: mock(),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const slot = new Date("2026-02-10T17:00:00"); // At or after 5 PM

      expect(service.bookSlot("user-1", slot)).rejects.toThrow(
        OutOfServiceHourError,
      );
    });

    it("should throw SlotOccupiedError when slot is already booked", async () => {
      const mockRepository = {
        getSlots: mock(),
        bookSlot: mock(() => {
          throw new SlotOccupiedError();
        }),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const slot = new Date("2026-02-10T10:00:00");

      expect(service.bookSlot("user-1", slot)).rejects.toThrow(
        SlotOccupiedError,
      );
    });

    it("should throw UserNotFoundError when user does not exist", async () => {
      const mockRepository = {
        getSlots: mock(),
        bookSlot: mock(() => {
          throw new UserNotFoundError();
        }),
      } as unknown as BookingsRepository;

      const service = new BookingsService(mockRepository);
      const slot = new Date("2026-02-10T10:00:00");

      expect(service.bookSlot("non-existent-user", slot)).rejects.toThrow(
        UserNotFoundError,
      );
    });
  });
});
