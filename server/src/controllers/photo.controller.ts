import type { ProgressPhoto } from "@prisma/client";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { formatUtcMonth, startOfUtcDay } from "../utils/date.js";

export async function listPhotos(req: Request, res: Response) {
  const photos = await prisma.progressPhoto.findMany({
    where: { userId: req.user!.id },
    orderBy: [{ date: "desc" }, { pose: "asc" }],
    take: 300
  });

  res.json({
    photos,
    monthlyComparison: buildMonthlyComparison(photos)
  });
}

export async function createPhoto(req: Request, res: Response) {
  const photo = await prisma.progressPhoto.create({
    data: {
      userId: req.user!.id,
      date: startOfUtcDay(req.body.date),
      pose: req.body.pose,
      imageUrl: req.body.imageUrl,
      notes: req.body.notes
    }
  });

  res.status(201).json({ photo });
}

export async function updatePhoto(req: Request, res: Response) {
  await ensurePhotoOwner(req.params.id, req.user!.id);
  const photo = await prisma.progressPhoto.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
      ...(req.body.date ? { date: startOfUtcDay(req.body.date) } : {})
    }
  });

  res.json({ photo });
}

export async function deletePhoto(req: Request, res: Response) {
  await ensurePhotoOwner(req.params.id, req.user!.id);
  await prisma.progressPhoto.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensurePhotoOwner(id: string, userId: string) {
  const photo = await prisma.progressPhoto.findFirst({
    where: { id, userId },
    select: { id: true }
  });

  if (!photo) {
    throw new AppError("Progress photo not found", 404);
  }
}

function buildMonthlyComparison(photos: ProgressPhoto[]) {
  const byMonth = new Map<string, Record<string, ProgressPhoto | undefined>>();

  for (const photo of photos) {
    const month = formatUtcMonth(photo.date);
    const poses = byMonth.get(month) ?? {};
    poses[photo.pose.toLowerCase()] = photo;
    byMonth.set(month, poses);
  }

  return Array.from(byMonth.entries())
    .map(([month, poses]) => ({ month, ...poses }))
    .sort((a, b) => b.month.localeCompare(a.month));
}
