import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters long"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 characters long")
    .max(20, "Phone number must be at most 20 characters long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long"),
  role: z.enum(["admin", "user"]).optional().default("user"),
});

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 characters long")
    .max(20, "Phone number must be at most 20 characters long"),
  password: z
    .string()
    .min(1, "Password is required"),
});
