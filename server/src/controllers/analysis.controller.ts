import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { addUtcDays, formatUtcDay, startOfUtcWeek } from "../utils/date.js";

export async function getWeeklyAnalysis(req: Request, res: Response) {
  const userId = req.user!.id;
  const weekStart = startOfUtcWeek(req.query.weekStart instanceof Date ? req.query.weekStart : new Date());
  const weekEnd = addUtcDays(weekStart, 7);
  const previousWeekStart = addUtcDays(weekStart, -7);

  const [profile, weights, nutrition, workouts, records] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.bodyWeightEntry.findMany({
      where: {
        userId,
        date: {
          gte: previousWeekStart,
          lt: weekEnd
        }
      },
      orderBy: { date: "asc" }
    }),
    prisma.nutritionEntry.findMany({
      where: {
        userId,
        date: {
          gte: weekStart,
          lt: weekEnd
        }
      }
    }),
    prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: weekStart,
          lt: weekEnd
        }
      }
    }),
    prisma.personalRecord.findMany({
      where: {
        userId,
        date: {
          gte: addUtcDays(weekStart, -90),
          lt: weekEnd
        }
      },
      orderBy: { date: "asc" }
    })
  ]);

  const currentWeights = weights.filter((entry) => entry.date >= weekStart && entry.date < weekEnd);
  const previousWeights = weights.filter((entry) => entry.date >= previousWeekStart && entry.date < weekStart);
  const currentAverageWeight = average(currentWeights.map((entry) => entry.weightKg));
  const previousAverageWeight = average(previousWeights.map((entry) => entry.weightKg));
  const weightRateKgPerWeek =
    currentAverageWeight !== null && previousAverageWeight !== null
      ? round(currentAverageWeight - previousAverageWeight, 2)
      : null;

  const proteinGoal = profile?.proteinGoal ?? 150;
  const proteinByDay = sumProteinByDay(nutrition);
  const proteinDaysHit = Array.from({ length: 7 }).filter((_, index) => {
    const day = formatUtcDay(addUtcDays(weekStart, index));
    return (proteinByDay.get(day) ?? 0) >= proteinGoal * 0.9;
  }).length;
  const proteinConsistency = Math.round((proteinDaysHit / 7) * 100);

  const workoutDays = new Set(workouts.map((workout) => formatUtcDay(workout.date))).size;
  const workoutConsistency = Math.min(100, Math.round((workoutDays / 4) * 100));

  const currentWeekRecords = records.filter((record) => record.date >= weekStart);
  const newPrs = currentWeekRecords.filter((record) => record.isNewPr).length;
  const strengthProgression = Math.min(100, newPrs * 25 + strengthMomentumScore(records, weekStart));

  const summary = buildSummary({
    weightRateKgPerWeek,
    proteinConsistency,
    workoutConsistency,
    strengthProgression,
    newPrs
  });

  const analysis = await prisma.weeklyAnalysis.upsert({
    where: {
      userId_weekStart: {
        userId,
        weekStart
      }
    },
    create: {
      userId,
      weekStart,
      weightRateKgPerWeek,
      proteinConsistency,
      workoutConsistency,
      strengthProgression,
      summary,
      weightTrend: buildWeightTrend(weightRateKgPerWeek),
      proteinInsight: `${proteinDaysHit}/7 days reached at least 90% of your ${proteinGoal} g protein goal.`,
      workoutInsight: `${workoutDays} distinct training days logged this week.`,
      strengthInsight:
        newPrs > 0
          ? `${newPrs} new PR${newPrs === 1 ? "" : "s"} logged this week.`
          : "No new PRs logged this week yet."
    },
    update: {
      weightRateKgPerWeek,
      proteinConsistency,
      workoutConsistency,
      strengthProgression,
      summary,
      weightTrend: buildWeightTrend(weightRateKgPerWeek),
      proteinInsight: `${proteinDaysHit}/7 days reached at least 90% of your ${proteinGoal} g protein goal.`,
      workoutInsight: `${workoutDays} distinct training days logged this week.`,
      strengthInsight:
        newPrs > 0
          ? `${newPrs} new PR${newPrs === 1 ? "" : "s"} logged this week.`
          : "No new PRs logged this week yet."
    }
  });

  res.json({
    analysis,
    metrics: {
      currentAverageWeight,
      previousAverageWeight,
      proteinDaysHit,
      workoutDays,
      newPrs
    }
  });
}

type SummaryInput = {
  weightRateKgPerWeek: number | null;
  proteinConsistency: number;
  workoutConsistency: number;
  strengthProgression: number;
  newPrs: number;
};

function buildSummary(input: SummaryInput) {
  const weight =
    input.weightRateKgPerWeek === null
      ? "Weight trend needs more daily entries."
      : `Weight is moving ${Math.abs(input.weightRateKgPerWeek).toFixed(2)} kg/week ${
          input.weightRateKgPerWeek >= 0 ? "up" : "down"
        }.`;
  const protein =
    input.proteinConsistency >= 80
      ? "Protein consistency is strong."
      : "Protein consistency is the clearest lever to tighten next.";
  const workouts =
    input.workoutConsistency >= 75
      ? "Workout consistency is on track."
      : "A few more logged training days would make this week sturdier.";
  const strength =
    input.newPrs > 0
      ? "Strength is progressing with new PRs."
      : input.strengthProgression > 0
        ? "Strength trend is building, even without a fresh PR."
        : "Strength progression needs more PR history.";

  return `${weight} ${protein} ${workouts} ${strength}`;
}

function buildWeightTrend(rate: number | null) {
  if (rate === null) return "Log daily bodyweight for two weeks to calculate your weekly rate.";
  if (Math.abs(rate) < 0.1) return "Bodyweight is essentially stable this week.";
  return `Bodyweight is trending ${rate > 0 ? "up" : "down"} at ${Math.abs(rate).toFixed(2)} kg/week.`;
}

function sumProteinByDay(entries: Array<{ date: Date; proteinG: number }>) {
  const map = new Map<string, number>();
  for (const entry of entries) {
    const day = formatUtcDay(entry.date);
    map.set(day, (map.get(day) ?? 0) + entry.proteinG);
  }
  return map;
}

function strengthMomentumScore(records: Array<{ date: Date; oneRepMaxKg: number }>, weekStart: Date) {
  const current = average(records.filter((record) => record.date >= weekStart).map((record) => record.oneRepMaxKg));
  const previous = average(records.filter((record) => record.date < weekStart).map((record) => record.oneRepMaxKg));
  if (current === null || previous === null || previous === 0) return 0;
  return Math.max(0, Math.min(50, Math.round(((current - previous) / previous) * 500)));
}

function average(values: number[]) {
  if (values.length === 0) return null;
  return round(values.reduce((sum, value) => sum + value, 0) / values.length, 2);
}

function round(value: number, decimals: number) {
  const multiplier = 10 ** decimals;
  return Math.round(value * multiplier) / multiplier;
}
