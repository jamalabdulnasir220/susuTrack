import { z } from "zod";

export const summaryPeriodSchema = z.object({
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

