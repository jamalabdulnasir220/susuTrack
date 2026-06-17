import { z } from "zod";

export const createPaymentSchema = z.object({
  memberId: z
    .string()
    .trim()
    .min(1, "Member id is required"),
  amount: z
    .coerce
    .number()
    .positive("Payment amount must be greater than 0"),
  week: z
    .coerce
    .number()
    .int("Week must be a whole number")
    .min(1, "Week must be at least 1")
    .max(53, "Week must be at most 53"),
  month: z
    .coerce
    .number()
    .int("Month must be a whole number")
    .min(1, "Month must be at least 1")
    .max(12, "Month must be at most 12"),
  year: z
    .coerce
    .number()
    .int("Year must be a whole number")
    .min(2000, "Year must be 2000 or later"),
});

export const updatePaymentSchema = createPaymentSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
