import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { startOfUtcDay } from "../utils/date.js";

export async function listRecords(req: Request, res: Response) {
  const records = await prisma.personalRecord.findMany({
    where: { userId: req.user!.id },
    orderBy: [{ exerciseName: "asc" }, { date: "desc" }]
  });

  res.json({
    records,
    bestByExercise: buildBestByExercise(records)
  });
}

export async function createRecord(req: Request, res: Response) {
  const oneRepMaxKg = estimateOneRepMax(req.body.weightKg, req.body.reps);
  const previousBest = await prisma.personalRecord.findFirst({
    where: {
      userId: req.user!.id,
      exerciseName: req.body.exerciseName
    },
    orderBy: { oneRepMaxKg: "desc" },
    select: { oneRepMaxKg: true }
  });

  const record = await prisma.personalRecord.create({
    data: {
      userId: req.user!.id,
      exerciseName: req.body.exerciseName,
      weightKg: req.body.weightKg,
      reps: req.body.reps,
      oneRepMaxKg,
      date: startOfUtcDay(req.body.date),
      notes: req.body.notes,
      isNewPr: !previousBest || oneRepMaxKg > previousBest.oneRepMaxKg
    }
  });

  res.status(201).json({ record });
}

export async function updateRecord(req: Request, res: Response) {
  const existing = await ensureRecordOwner(req.params.id, req.user!.id);
  const weightKg = req.body.weightKg ?? existing.weightKg;
  const reps = req.body.reps ?? existing.reps;
  const exerciseName = req.body.exerciseName ?? existing.exerciseName;
  const oneRepMaxKg = estimateOneRepMax(weightKg, reps);

  const previousBest = await prisma.personalRecord.findFirst({
    where: {
      userId: req.user!.id,
      exerciseName,
      NOT: { id: req.params.id }
    },
    orderBy: { oneRepMaxKg: "desc" },
    select: { oneRepMaxKg: true }
  });

  const record = await prisma.personalRecord.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
      ...(req.body.date ? { date: startOfUtcDay(req.body.date) } : {}),
      oneRepMaxKg,
      isNewPr: !previousBest || oneRepMaxKg > previousBest.oneRepMaxKg
    }
  });

  res.json({ record });
}

export async function deleteRecord(req: Request, res: Response) {
  await ensureRecordOwner(req.params.id, req.user!.id);
  await prisma.personalRecord.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensureRecordOwner(id: string, userId: string) {
  const record = await prisma.personalRecord.findFirst({
    where: { id, userId }
  });

  if (!record) {
    throw new AppError("Personal record not found", 404);
  }

  return record;
}

export function estimateOneRepMax(weightKg: number, reps: number) {
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

function buildBestByExercise(records: Array<{ exerciseName: string; oneRepMaxKg: number }>) {
  const best = new Map<string, { exerciseName: string; oneRepMaxKg: number }>();

  for (const record of records) {
    const current = best.get(record.exerciseName);
    if (!current || record.oneRepMaxKg > current.oneRepMaxKg) {
      best.set(record.exerciseName, {
        exerciseName: record.exerciseName,
        oneRepMaxKg: record.oneRepMaxKg
      });
    }
  }

  return Array.from(best.values()).sort((a, b) => a.exerciseName.localeCompare(b.exerciseName));
}
