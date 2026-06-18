import { z } from "zod";
import { dateInput } from "./common.schema.js";

export const workoutCreateSchema = z.object({
  exerciseName: z.string().trim().min(1).max(120),
  sets: z.number().int().min(1).max(100),
  reps: z.number().int().min(1).max(1000),
  weightKg: z.number().min(0).max(1000),
  date: dateInput
});

export const workoutUpdateSchema = workoutCreateSchema.partial();
