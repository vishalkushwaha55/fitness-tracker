import { z } from "zod";
import { dateInput } from "./common.schema.js";

export const bodyWeightCreateSchema = z.object({
  date: dateInput,
  weightKg: z.number().min(25).max(400),
  notes: z.string().trim().max(500).nullable().optional()
});

export const bodyWeightUpdateSchema = bodyWeightCreateSchema.partial();
