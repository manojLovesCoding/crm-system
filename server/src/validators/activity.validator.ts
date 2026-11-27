
import { z } from "zod";

export const createActivitySchema = z.object({
  type: z.enum(["CALL", "EMAIL", "MEETING", "TASK", "NOTE"]),

  title: z.string().trim().min(2).max(150),

  description: z.string().trim().max(2000).optional(),

  status: z
    .enum(["PENDING", "COMPLETED", "CANCELLED"])
    .optional(),

  dueDate: z.coerce.date().optional().nullable(),

  userId: z.string().optional(),

  leadId: z.string().optional().nullable(),

  customerId: z.string().optional().nullable(),

  dealId: z.string().optional().nullable(),
});

export const updateActivitySchema =
  createActivitySchema.partial();

export type CreateActivityInput = z.infer<
  typeof createActivitySchema
>;

export type UpdateActivityInput = z.infer<
  typeof updateActivitySchema
>;
