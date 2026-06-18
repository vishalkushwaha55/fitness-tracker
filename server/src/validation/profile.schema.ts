import { FitnessGoal } from "@prisma/client";
import { z } from "zod";

export const profileSchema = z.object({
  age: z.number().int().min(13).max(120).nullable().optional(),
  heightCm: z.number().min(80).max(260).nullable().optional(),
  weightKg: z.number().min(25).max(400).nullable().optional(),
  fitnessGoal: z.nativeEnum(FitnessGoal).optional(),
  calorieGoal: z.number().int().min(800).max(10000).optional(),
  proteinGoal: z.number().min(20).max(500).optional()
});
