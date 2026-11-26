
import { z } from "zod";

export const createLeadSchema = z.object({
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
  source: z.string().trim().max(100).optional(),

  status: z
    .enum(["NEW", "CONTACTED", "QUALIFIED", "UNQUALIFIED"])
    .optional(),

  notes: z.string().trim().max(2000).optional(),
  assignedToId: z.string().optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
