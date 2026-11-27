
import { z } from "zod";

export const createCustomerSchema = z.object({
  firstName: z.string().trim().min(2).max(80),

  lastName: z.string().trim().min(1).max(80),

  email: z
    .string()
    .trim()
    .email()
    .toLowerCase()
    .optional()
    .or(z.literal("")),

  phone: z.string().trim().max(20).optional(),

  company: z.string().trim().max(120).optional(),

  jobTitle: z.string().trim().max(100).optional(),

  address: z.string().trim().max(300).optional(),

  city: z.string().trim().max(100).optional(),

  state: z.string().trim().max(100).optional(),

  country: z.string().trim().max(100).optional(),

  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),

  notes: z.string().trim().max(2000).optional(),

  assignedToId: z.string().optional(),
});

export const updateCustomerSchema =
  createCustomerSchema.partial();

export type CreateCustomerInput = z.infer<
  typeof createCustomerSchema
>;

export type UpdateCustomerInput = z.infer<
  typeof updateCustomerSchema
>;
