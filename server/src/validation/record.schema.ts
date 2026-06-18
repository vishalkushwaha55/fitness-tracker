import { z } from "zod";
import { dateInput } from "./common.schema.js";

export const recordCreateSchema = z.object({
  exerciseName: z.string().trim().min(1).max(120),
  weightKg: z.number().min(0).max(1000),
  reps: z.number().int().min(1).max(1000),
  date: dateInput,
  notes: z.string().trim().max(500).nullable().optional()
});

export const recordUpdateSchema = recordCreateSchema.partial();
