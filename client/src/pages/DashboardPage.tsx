import { useEffect, useState } from "react";
import { Activity, Dumbbell, Flame, Scale, Target, Trophy } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { MetricCard } from "../components/MetricCard";
import { ProgressBar } from "../components/ProgressBar";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { formatDate, goalLabel } from "../lib/format";
import type { DashboardData, ProgressData } from "../types/api";

type DashboardPageProps = {
  refreshKey: number;
};

export function DashboardPage({ refreshKey }: DashboardPageProps) {
  const { token, user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const [dashboardResponse, progressResponse] = await Promise.all([
          api.getDashboard(token),
          api.getProgress(token, 14)
        ]);
        if (!cancelled) {
          setDashboard(dashboardResponse);
          setProgress(progressResponse);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, token]);

  const points =
    progress?.points.map((point) => ({
      ...point,
      label: formatDate(point.date)
    })) ?? [];

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !dashboard) {
    return (
      <div className="panel p-5 text-sm text-rose-700 dark:text-rose-200">
        {error || "Dashboard unavailable"}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title={`Welcome back, ${user?.name.split(" ")[0] ?? "athlete"}`}
        subtitle={`${goalLabel(user?.profile?.fitnessGoal ?? "GENERAL")} plan`}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          icon={Scale}
          label="Current weight"
          value={dashboard.currentWeight ? `${dashboard.currentWeight} kg` : "Not set"}
          helper="Latest daily log"
          tone="teal"
        />
        <MetricCard
          icon={Scale}
          label="Weekly avg"
          value={dashboard.weeklyAverageWeight ? `${dashboard.weeklyAverageWeight} kg` : "Not set"}
          helper="7-day bodyweight"
          tone="cyan"
        />
        <MetricCard
          icon={Flame}
          label="Workout streak"
          value={`${dashboard.workoutStreak} days`}
          helper={`${dashboard.todayWorkouts} workouts logged today`}
          tone="amber"
        />
        <MetricCard
          icon={Trophy}
          label="New PRs"
          value={`${dashboard.newPrsThisWeek}`}
          helper="This week"
          tone="amber"
        />
        <MetricCard
          icon={Target}
          label="Calories"
          value={`${dashboard.calories.consumed}`}
          helper={`${dashboard.calories.goal} kcal daily goal`}
          tone="rose"
        />
        <MetricCard
          icon={Activity}
          label="Protein"
          value={`${Math.round(dashboard.protein.consumed)} g`}
          helper={`${dashboard.protein.goal} g daily goal`}
          tone="cyan"
        />
      </section>

      {dashboard.latestWeeklySummary ? (
        <section className="panel p-5">
          <p className="label">Weekly analysis</p>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{dashboard.latestWeeklySummary}</p>
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="panel space-y-5 p-5">
          <div>
            <p className="label">Today</p>
            <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">Nutrition Progress</h2>
          </div>
          <ProgressBar label="Calories" value={dashboard.calories.percentage} tone="rose" />
          <ProgressBar label="Protein" value={dashboard.protein.percentage} tone="cyan" />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="label">Carbs</p>
              <p className="mt-1 text-xl font-bold">{Math.round(dashboard.macros.carbsG)} g</p>
            </div>
            <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="label">Fats</p>
              <p className="mt-1 text-xl font-bold">{Math.round(dashboard.macros.fatsG)} g</p>
            </div>
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="label">Last 14 days</p>
              <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">Training Volume</h2>
            </div>
            <Dumbbell className="h-5 w-5 text-brand-600" aria-hidden="true" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" opacity={0.35} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={48} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #d4d4d8" }}
                  formatter={(value) => [`${Math.round(Number(value))} kg`, "Volume"]}
                />
                <Area
                  type="monotone"
                  dataKey="workoutVolume"
                  stroke="#0d9488"
                  strokeWidth={2}
                  fill="url(#volumeGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="h-36 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" key={index} />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
    </div>
  );
}
