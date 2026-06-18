import { z } from "zod";

export const idParamsSchema = z.object({
  id: z.string().min(1)
});

export const dateInput = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date")
  .transform((value) => new Date(value));

export const progressQuerySchema = z.object({
  days: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : 30))
    .pipe(z.number().int().min(7).max(365))
});

export const weekQuerySchema = z.object({
  weekStart: z
    .string()
    .optional()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), "Invalid week start")
    .transform((value) => (value ? new Date(value) : undefined))
});
