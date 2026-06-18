import { z } from "zod";
import { dateInput } from "./common.schema.js";

const measurementValue = z.number().min(1).max(400).nullable().optional();

export const measurementCreateSchema = z.object({
  date: dateInput,
  armsCm: measurementValue,
  chestCm: measurementValue,
  waistCm: measurementValue,
  shouldersCm: measurementValue,
  thighsCm: measurementValue,
  notes: z.string().trim().max(500).nullable().optional()
});

export const measurementUpdateSchema = measurementCreateSchema.partial();
