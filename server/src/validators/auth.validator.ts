
import { z } from "zod";

// Initial Admin registration validation
export const adminRegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(80, "Name cannot exceed 80 characters."),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .toLowerCase(),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters.")
    .max(72, "Password cannot exceed 72 characters."),
});

// Login validation
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required.")
    .max(72, "Invalid email or password."),
});

export type AdminRegisterInput = z.infer<
  typeof adminRegisterSchema
>;

export type LoginInput = z.infer<typeof loginSchema>;
