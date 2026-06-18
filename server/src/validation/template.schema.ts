import { z } from "zod";

const templateExerciseSchema = z.object({
  exerciseName: z.string().trim().min(1).max(120),
  sets: z.number().int().min(1).max(100),
  reps: z.number().int().min(1).max(1000),
  weightKg: z.number().min(0).max(1000).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  order: z.number().int().min(1).max(200).optional()
});

export const templateCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  notes: z.string().trim().max(1000).nullable().optional(),
  exercises: z.array(templateExerciseSchema).min(1).max(50)
});

export const templateUpdateSchema = templateCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required"
);
