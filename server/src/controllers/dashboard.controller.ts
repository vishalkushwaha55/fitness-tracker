import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { addUtcDays, formatUtcDay, startOfUtcDay, startOfUtcWeek } from "../utils/date.js";

export async function getDashboard(req: Request, res: Response) {
  const userId = req.user!.id;
  const today = startOfUtcDay();
  const tomorrow = addUtcDays(today, 1);

  const weekStart = startOfUtcWeek(today);

  const [profile, todayNutrition, todayWorkouts, recentWorkouts, latestWeight, recentWeights, newPrsThisWeek, latestAnalysis] =
    await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.nutritionEntry.findMany({
      where: {
        userId,
        date: {
          gte: today,
          lt: tomorrow
        }
      }
    }),
    prisma.workout.count({
      where: {
        userId,
        date: {
          gte: today,
          lt: tomorrow
        }
      }
    }),
    prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: addUtcDays(today, -60)
        }
      },
      select: { date: true },
      orderBy: { date: "desc" }
    }),
    prisma.bodyWeightEntry.findFirst({
      where: { userId },
      orderBy: { date: "desc" }
    }),
    prisma.bodyWeightEntry.findMany({
      where: {
        userId,
        date: {
          gte: addUtcDays(today, -6),
          lt: tomorrow
        }
      }
    }),
    prisma.personalRecord.count({
      where: {
        userId,
        isNewPr: true,
        date: {
          gte: weekStart,
          lt: addUtcDays(weekStart, 7)
        }
      }
    }),
    prisma.weeklyAnalysis.findFirst({
      where: { userId },
      orderBy: { weekStart: "desc" }
    })
  ]);

  const nutritionTotals = todayNutrition.reduce(
    (totals, entry) => ({
      calories: totals.calories + entry.calories,
      proteinG: totals.proteinG + entry.proteinG,
      carbsG: totals.carbsG + entry.carbsG,
      fatsG: totals.fatsG + entry.fatsG
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatsG: 0 }
  );

  const calorieGoal = profile?.calorieGoal ?? 2200;
  const proteinGoal = profile?.proteinGoal ?? 150;

  res.json({
    currentWeight: latestWeight?.weightKg ?? profile?.weightKg ?? null,
    weeklyAverageWeight: average(recentWeights.map((entry) => entry.weightKg)),
    workoutStreak: calculateWorkoutStreak(recentWorkouts.map((workout) => workout.date)),
    todayWorkouts,
    newPrsThisWeek,
    latestWeeklySummary: latestAnalysis?.summary ?? null,
    calories: {
      consumed: nutritionTotals.calories,
      goal: calorieGoal,
      percentage: Math.min(100, Math.round((nutritionTotals.calories / calorieGoal) * 100))
    },
    protein: {
      consumed: nutritionTotals.proteinG,
      goal: proteinGoal,
      percentage: Math.min(100, Math.round((nutritionTotals.proteinG / proteinGoal) * 100))
    },
    macros: {
      carbsG: nutritionTotals.carbsG,
      fatsG: nutritionTotals.fatsG
    }
  });
}

function average(values: number[]) {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

function calculateWorkoutStreak(dates: Date[]) {
  const daysWithWorkouts = new Set(dates.map(formatUtcDay));
  let cursor = startOfUtcDay();

  if (!daysWithWorkouts.has(formatUtcDay(cursor)) && daysWithWorkouts.has(formatUtcDay(addUtcDays(cursor, -1)))) {
    cursor = addUtcDays(cursor, -1);
  }

  let streak = 0;
  while (daysWithWorkouts.has(formatUtcDay(cursor))) {
    streak += 1;
    cursor = addUtcDays(cursor, -1);
  }

  return streak;
}
