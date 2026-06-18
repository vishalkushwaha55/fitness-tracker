import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { addUtcDays, startOfUtcDay } from "../utils/date.js";

export async function listBodyWeights(req: Request, res: Response) {
  const userId = req.user!.id;
  const entries = await prisma.bodyWeightEntry.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: 365
  });

  res.json({
    entries,
    weeklyAverage: average(entries.filter((entry) => entry.date >= addUtcDays(startOfUtcDay(), -6)).map((entry) => entry.weightKg))
  });
}

export async function createBodyWeight(req: Request, res: Response) {
  const date = startOfUtcDay(req.body.date);
  const entry = await prisma.bodyWeightEntry.upsert({
    where: {
      userId_date: {
        userId: req.user!.id,
        date
      }
    },
    create: {
      userId: req.user!.id,
      date,
      weightKg: req.body.weightKg,
      notes: req.body.notes
    },
    update: {
      weightKg: req.body.weightKg,
      notes: req.body.notes
    }
  });

  res.status(201).json({ entry });
}

export async function updateBodyWeight(req: Request, res: Response) {
  await ensureBodyWeightOwner(req.params.id, req.user!.id);
  const entry = await prisma.bodyWeightEntry.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
      ...(req.body.date ? { date: startOfUtcDay(req.body.date) } : {})
    }
  });

  res.json({ entry });
}

export async function deleteBodyWeight(req: Request, res: Response) {
  await ensureBodyWeightOwner(req.params.id, req.user!.id);
  await prisma.bodyWeightEntry.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensureBodyWeightOwner(id: string, userId: string) {
  const entry = await prisma.bodyWeightEntry.findFirst({
    where: { id, userId },
    select: { id: true }
  });

  if (!entry) {
    throw new AppError("Bodyweight entry not found", 404);
  }
}

function average(values: number[]) {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
