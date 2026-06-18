import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { startOfUtcDay } from "../utils/date.js";

export async function listMeasurements(req: Request, res: Response) {
  const measurements = await prisma.bodyMeasurement.findMany({
    where: { userId: req.user!.id },
    orderBy: { date: "desc" },
    take: 100
  });

  res.json({ measurements });
}

export async function createMeasurement(req: Request, res: Response) {
  const date = startOfUtcDay(req.body.date);
  const measurement = await prisma.bodyMeasurement.upsert({
    where: {
      userId_date: {
        userId: req.user!.id,
        date
      }
    },
    create: {
      userId: req.user!.id,
      ...req.body,
      date
    },
    update: {
      ...req.body,
      date
    }
  });

  res.status(201).json({ measurement });
}

export async function updateMeasurement(req: Request, res: Response) {
  await ensureMeasurementOwner(req.params.id, req.user!.id);
  const measurement = await prisma.bodyMeasurement.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
      ...(req.body.date ? { date: startOfUtcDay(req.body.date) } : {})
    }
  });

  res.json({ measurement });
}

export async function deleteMeasurement(req: Request, res: Response) {
  await ensureMeasurementOwner(req.params.id, req.user!.id);
  await prisma.bodyMeasurement.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensureMeasurementOwner(id: string, userId: string) {
  const measurement = await prisma.bodyMeasurement.findFirst({
    where: { id, userId },
    select: { id: true }
  });

  if (!measurement) {
    throw new AppError("Body measurement not found", 404);
  }
}
