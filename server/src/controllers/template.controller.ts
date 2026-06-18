import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function listTemplates(req: Request, res: Response) {
  const templates = await prisma.workoutTemplate.findMany({
    where: { userId: req.user!.id },
    include: { exercises: { orderBy: { order: "asc" } } },
    orderBy: { updatedAt: "desc" }
  });

  res.json({ templates });
}

export async function createTemplate(req: Request, res: Response) {
  const template = await prisma.workoutTemplate.create({
    data: {
      userId: req.user!.id,
      name: req.body.name,
      notes: req.body.notes,
      exercises: {
        create: req.body.exercises.map((exercise: TemplateExerciseInput, index: number) => ({
          exerciseName: exercise.exerciseName,
          sets: exercise.sets,
          reps: exercise.reps,
          weightKg: exercise.weightKg,
          notes: exercise.notes,
          order: exercise.order ?? index + 1
        }))
      }
    },
    include: { exercises: { orderBy: { order: "asc" } } }
  });

  res.status(201).json({ template });
}

export async function updateTemplate(req: Request, res: Response) {
  await ensureTemplateOwner(req.params.id, req.user!.id);

  const template = await prisma.$transaction(async (tx) => {
    if (req.body.exercises) {
      await tx.workoutTemplateExercise.deleteMany({ where: { templateId: req.params.id } });
    }

    return tx.workoutTemplate.update({
      where: { id: req.params.id },
      data: {
        name: req.body.name,
        notes: req.body.notes,
        ...(req.body.exercises
          ? {
              exercises: {
                create: req.body.exercises.map((exercise: TemplateExerciseInput, index: number) => ({
                  exerciseName: exercise.exerciseName,
                  sets: exercise.sets,
                  reps: exercise.reps,
                  weightKg: exercise.weightKg,
                  notes: exercise.notes,
                  order: exercise.order ?? index + 1
                }))
              }
            }
          : {})
      },
      include: { exercises: { orderBy: { order: "asc" } } }
    });
  });

  res.json({ template });
}

export async function deleteTemplate(req: Request, res: Response) {
  await ensureTemplateOwner(req.params.id, req.user!.id);
  await prisma.workoutTemplate.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

async function ensureTemplateOwner(id: string, userId: string) {
  const template = await prisma.workoutTemplate.findFirst({
    where: { id, userId },
    select: { id: true }
  });

  if (!template) {
    throw new AppError("Workout template not found", 404);
  }
}

type TemplateExerciseInput = {
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg?: number | null;
  notes?: string | null;
  order?: number;
};
