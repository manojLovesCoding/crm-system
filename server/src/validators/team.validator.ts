
import { z } from "zod";

export const createSalesRepSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72),
});

export const updateSalesRepSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  isActive: z.boolean().optional(),
});

export type CreateSalesRepInput = z.infer<
  typeof createSalesRepSchema
>;

export type UpdateSalesRepInput = z.infer<
  typeof updateSalesRepSchema
>;
