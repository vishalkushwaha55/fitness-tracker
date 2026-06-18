import { z } from "zod";
import { dateInput } from "./common.schema.js";

export const nutritionCreateSchema = z.object({
  date: dateInput,
  calories: z.number().int().min(0).max(20000),
  proteinG: z.number().min(0).max(1000),
  carbsG: z.number().min(0).max(2000),
  fatsG: z.number().min(0).max(1000)
});

export const nutritionUpdateSchema = nutritionCreateSchema.partial();
