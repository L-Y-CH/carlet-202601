import { BadRequestError } from "../web/web.error";

export class OutOfServiceHourError extends BadRequestError {
  constructor(message: string = "Shop closed") {
    super(message);
  }
}

export class SlotOccupiedError extends BadRequestError {
  constructor(message: string = "Slot full") {
    super(message);
  }
}

export class UserNotFoundError extends BadRequestError {
  constructor(message: string = "User not found") {
    super(message);
  }
}

export class BookingConstraintViolatedError {}

export class UserConstraintViolatedError {}
