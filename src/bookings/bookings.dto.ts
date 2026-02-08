import { z } from "zod";

/**
 * GET slots
 */
export const getValidSlotsSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "invalid date format")
    .refine((date) => !isNaN(new Date(date).getTime()), "invalid date"),
});

export type GetValidSlotsQuery = z.infer<typeof getValidSlotsSchema>;

export type GetValidSlotsResponse = {
  available_times: string[];
};

/**
 * POST bookings
 */
export const createBookingSchema = z.object({
  user_id: z.string().min(1, "user_id is required"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "invalid date format")
    .refine((date) => !isNaN(new Date(date).getTime()), "invalid date"),
  time: z.string().regex(/^\d{1,2}:00$/, "invalid time format"),
});

export type CreateBookingRequest = z.infer<typeof createBookingSchema>;

export type CreateBookingResponse = {
  booking_id: string;
};
