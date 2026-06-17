import { z } from "zod";

const frequencySchema = z.enum(["weekly", "biweekly", "monthly"]);

export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Group name must be at least 2 characters long"),
  contributionAmount: z
    .coerce
    .number()
    .positive("Contribution amount must be greater than 0"),
  contributionFrequency: frequencySchema,
  collectionFrequency: frequencySchema,
  startDate: z.coerce.date(),
});

export const updateGroupSchema = createGroupSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
