import { PhotoPose } from "@prisma/client";
import { z } from "zod";
import { dateInput } from "./common.schema.js";

export const photoCreateSchema = z.object({
  date: dateInput,
  pose: z.nativeEnum(PhotoPose),
  imageUrl: z.string().trim().min(1).max(12_000_000),
  notes: z.string().trim().max(500).nullable().optional()
});

export const photoUpdateSchema = photoCreateSchema.partial();
