import { z } from "zod";

export const createDealSchema = z.object({
  title: z.string().trim().min(2).max(150),

  description: z.string().trim().max(2000).optional(),

  amount: z.coerce.number().min(0).max(9999999999.99).optional(),

  stage: z
    .enum([
      "PROSPECTING",
      "QUALIFICATION",
      "PROPOSAL",
      "NEGOTIATION",
      "WON",
      "LOST",
    ])
    .optional(),

  expectedCloseDate: z.coerce.date().optional().nullable(),

  actualCloseDate: z.coerce.date().optional().nullable(),

  customerId: z.string().optional().nullable(),

  leadId: z.string().optional().nullable(),

  assignedToId: z.string().optional().nullable(),
});

export const updateDealSchema = createDealSchema.partial();

export type CreateDealInput = z.infer<typeof createDealSchema>;

export type UpdateDealInput = z.infer<typeof updateDealSchema>;
