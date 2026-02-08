import { ServiceHours } from "./bookings.consts";
import {
  BookingConstraintViolatedError,
  OutOfServiceHourError,
  SlotOccupiedError,
  UserConstraintViolatedError,
  UserNotFoundError,
} from "./bookings.error";
import type { BookingsRepository } from "./bookings.repository";
import { excludeFromHourRange } from "./bookings.util";

export class BookingsService {
  constructor(private readonly bookingsRepository: BookingsRepository) {}

  async getValidSlots(date: Date): Promise<Date[]> {
    const occupiedSlots = await this.bookingsRepository.getSlots(date);

    const validHours = excludeFromHourRange(
      ServiceHours,
      occupiedSlots.map(({ slot }) => slot.getHours()),
    );

    return [...validHours].map(
      (hour) => new Date(date.setHours(hour, 0, 0, 0)),
    );
  }

  async bookSlot(userId: string, slot: Date): Promise<string> {
    const [start, end] = ServiceHours;

    if (slot.getHours() < start || slot.getHours() >= end) {
      throw new OutOfServiceHourError();
    }

    try {
      const booking = await this.bookingsRepository.bookSlot(userId, slot);
      return booking.id;
    } catch (error) {
      if (error instanceof BookingConstraintViolatedError) {
        throw new SlotOccupiedError();
      }

      if (error instanceof UserConstraintViolatedError) {
        throw new UserNotFoundError();
      }

      throw error;
    }
  }
}
