import { z } from "zod";

export const createMemberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Member name must be at least 2 characters long"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 characters long")
    .max(20, "Phone number must be at most 20 characters long"),
  collectionOrder: z
    .coerce
    .number()
    .int("Collection order must be a whole number")
    .positive("Collection order must be greater than 0"),
});

export const updateMemberSchema = createMemberSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
