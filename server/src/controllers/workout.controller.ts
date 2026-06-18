import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function listWorkouts(req: Request, res: Response) {
  const workouts = await prisma.workout.findMany({
    where: { userId: req.user!.id },
    orderBy: { date: "desc" },
    take: 100
  });

  res.json({ workouts });
}

export async function createWorkout(req: Request, res: Response) {
  const workout = await prisma.workout.create({
    data: {
      ...req.body,
      userId: req.user!.id
    }
  });

  res.status(201).json({ workout });
}

export async function updateWorkout(req: Request, res: Response) {
  await ensureWorkoutOwner(req.params.id, req.user!.id);

  const workout = await prisma.workout.update({
    where: { id: req.params.id },
    data: req.body
  });

  res.json({ workout });
}

export async function deleteWorkout(req: Request, res: Response) {
  await ensureWorkoutOwner(req.params.id, req.user!.id);
  await prisma.workout.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensureWorkoutOwner(id: string, userId: string) {
  const workout = await prisma.workout.findFirst({
    where: { id, userId },
    select: { id: true }
  });

  if (!workout) {
    throw new AppError("Workout not found", 404);
  }
}
