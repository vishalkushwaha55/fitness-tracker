import { useEffect, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { cn } from "../lib/cn";
import { formatDate, goalLabel } from "../lib/format";
import type { ProgressData } from "../types/api";

type ProgressPageProps = {
  refreshKey: number;
};

const windows = [14, 30, 90] as const;

export function ProgressPage({ refreshKey }: ProgressPageProps) {
  const { token } = useAuth();
  const [days, setDays] = useState<(typeof windows)[number]>(30);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const response = await api.getProgress(token, days);
        if (!cancelled) {
          setProgress(response);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load progress");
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
  }, [days, refreshKey, token]);

  const points =
    progress?.points.map((point) => ({
      ...point,
      label: formatDate(point.date)
    })) ?? [];

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Progress"
        subtitle={progress ? `${goalLabel(progress.goals.fitnessGoal)} goal history` : "Training and nutrition trends"}
        action={
          <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
            {windows.map((windowSize) => (
              <button
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition",
                  days === windowSize
                    ? "bg-brand-600 text-white"
                    : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                )}
                key={windowSize}
                type="button"
                onClick={() => setDays(windowSize)}
              >
                {windowSize}d
              </button>
            ))}
          </div>
        }
      />

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-80 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <ChartPanel title="Calories and Protein" subtitle="Daily nutrition totals">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" opacity={0.35} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis yAxisId="left" tickLine={false} axisLine={false} fontSize={12} width={48} />
                <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} fontSize={12} width={48} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #d4d4d8" }} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="calories" stroke="#e11d48" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="proteinG" stroke="#0891b2" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel title="Workout Volume" subtitle="Sets x reps x weight">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" opacity={0.35} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={56} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #d4d4d8" }} />
                <Bar dataKey="workoutVolume" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel title="Macro Balance" subtitle="Protein, carbs, and fats">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" opacity={0.35} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={48} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #d4d4d8" }} />
                <Legend />
                <Bar dataKey="proteinG" fill="#0891b2" radius={[6, 6, 0, 0]} />
                <Bar dataKey="carbsG" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="fatsG" fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel title="Workout Frequency" subtitle="Logged sessions by day">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" opacity={0.35} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={48} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #d4d4d8" }} />
                <Bar dataKey="workoutCount" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>
      )}
    </div>
  );
}

function ChartPanel({ children, subtitle, title }: { children: ReactNode; subtitle: string; title: string }) {
  return (
    <section className="panel p-5">
      <div className="mb-4">
        <p className="label">{subtitle}</p>
        <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">{title}</h2>
      </div>
      <div className="h-80">{children}</div>
    </section>
  );
}
