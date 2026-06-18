import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function listNutrition(req: Request, res: Response) {
  const entries = await prisma.nutritionEntry.findMany({
    where: { userId: req.user!.id },
    orderBy: { date: "desc" },
    take: 100
  });

  res.json({ entries });
}

export async function createNutrition(req: Request, res: Response) {
  const entry = await prisma.nutritionEntry.create({
    data: {
      ...req.body,
      userId: req.user!.id
    }
  });

  res.status(201).json({ entry });
}

export async function updateNutrition(req: Request, res: Response) {
  await ensureNutritionOwner(req.params.id, req.user!.id);

  const entry = await prisma.nutritionEntry.update({
    where: { id: req.params.id },
    data: req.body
  });

  res.json({ entry });
}

export async function deleteNutrition(req: Request, res: Response) {
  await ensureNutritionOwner(req.params.id, req.user!.id);
  await prisma.nutritionEntry.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensureNutritionOwner(id: string, userId: string) {
  const entry = await prisma.nutritionEntry.findFirst({
    where: { id, userId },
    select: { id: true }
  });

  if (!entry) {
    throw new AppError("Nutrition entry not found", 404);
  }
}
