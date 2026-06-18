import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { addUtcDays, formatUtcDay, startOfUtcDay } from "../utils/date.js";

type DailyPoint = {
  date: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  workoutVolume: number;
  workoutCount: number;
  weightKg: number | null;
};

export async function getProgress(req: Request, res: Response) {
  const userId = req.user!.id;
  const days = Number(req.query.days ?? 30);
  const end = startOfUtcDay();
  const start = addUtcDays(end, -(days - 1));

  const [profile, workouts, nutrition, bodyWeights] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: start,
          lt: addUtcDays(end, 1)
        }
      }
    }),
    prisma.nutritionEntry.findMany({
      where: {
        userId,
        date: {
          gte: start,
          lt: addUtcDays(end, 1)
        }
      }
    }),
    prisma.bodyWeightEntry.findMany({
      where: {
        userId,
        date: {
          gte: start,
          lt: addUtcDays(end, 1)
        }
      }
    })
  ]);

  const daily = new Map<string, DailyPoint>();
  for (let index = 0; index < days; index += 1) {
    const date = formatUtcDay(addUtcDays(start, index));
    daily.set(date, {
      date,
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatsG: 0,
      workoutVolume: 0,
      workoutCount: 0,
      weightKg: null
    });
  }

  for (const entry of nutrition) {
    const key = formatUtcDay(entry.date);
    const point = daily.get(key);
    if (!point) continue;
    point.calories += entry.calories;
    point.proteinG += entry.proteinG;
    point.carbsG += entry.carbsG;
    point.fatsG += entry.fatsG;
  }

  for (const workout of workouts) {
    const key = formatUtcDay(workout.date);
    const point = daily.get(key);
    if (!point) continue;
    point.workoutCount += 1;
    point.workoutVolume += workout.sets * workout.reps * workout.weightKg;
  }

  for (const entry of bodyWeights) {
    const key = formatUtcDay(entry.date);
    const point = daily.get(key);
    if (!point) continue;
    point.weightKg = entry.weightKg;
  }

  const points = Array.from(daily.values());
  if (profile?.weightKg && points.every((point) => point.weightKg === null)) {
    points[points.length - 1].weightKg = profile.weightKg;
  }

  res.json({
    goals: {
      calorieGoal: profile?.calorieGoal ?? 2200,
      proteinGoal: profile?.proteinGoal ?? 150,
      fitnessGoal: profile?.fitnessGoal ?? "GENERAL"
    },
    points
  });
}
