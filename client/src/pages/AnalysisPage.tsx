import { useCallback, useEffect, useState } from "react";
import { Bot, Dumbbell, Scale, ShieldCheck, Trophy } from "lucide-react";
import { MetricCard } from "../components/MetricCard";
import { ProgressBar } from "../components/ProgressBar";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { todayInputValue } from "../lib/format";
import type { WeeklyAnalysisResponse } from "../types/api";

type AnalysisPageProps = {
  refreshKey: number;
};

export function AnalysisPage({ refreshKey }: AnalysisPageProps) {
  const { token } = useAuth();
  const [weekStart, setWeekStart] = useState(todayInputValue());
  const [analysis, setAnalysis] = useState<WeeklyAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.getWeeklyAnalysis(token, weekStart);
      setAnalysis(response);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to generate weekly analysis");
    } finally {
      setLoading(false);
    }
  }, [token, weekStart]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Weekly Analysis"
        subtitle="AI-style check-in from your logged training, nutrition, and bodyweight"
        action={
          <input
            className="field w-auto"
            onChange={(event) => setWeekStart(event.target.value)}
            type="date"
            value={weekStart}
          />
        }
      />

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {loading || !analysis ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-36 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" key={index} />
          ))}
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              icon={Scale}
              label="Weight rate"
              value={
                analysis.analysis.weightRateKgPerWeek === null
                  ? "Needs data"
                  : `${analysis.analysis.weightRateKgPerWeek > 0 ? "+" : ""}${analysis.analysis.weightRateKgPerWeek} kg/wk`
              }
              helper={analysis.analysis.weightTrend}
              tone="teal"
            />
            <MetricCard
              icon={ShieldCheck}
              label="Protein"
              value={`${analysis.analysis.proteinConsistency}%`}
              helper={`${analysis.metrics.proteinDaysHit}/7 target days`}
              tone="cyan"
            />
            <MetricCard
              icon={Dumbbell}
              label="Workouts"
              value={`${analysis.analysis.workoutConsistency}%`}
              helper={`${analysis.metrics.workoutDays} training days`}
              tone="amber"
            />
            <MetricCard
              icon={Trophy}
              label="Strength"
              value={`${analysis.analysis.strengthProgression}%`}
              helper={`${analysis.metrics.newPrs} new PRs`}
              tone="rose"
            />
          </section>

          <section className="panel p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-100">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="label">Weekly summary</p>
                <h2 className="text-lg font-bold text-zinc-950 dark:text-white">Personal check-in</h2>
              </div>
            </div>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">{analysis.analysis.summary}</p>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <ProgressBar label="Protein consistency" value={analysis.analysis.proteinConsistency} tone="cyan" />
              <ProgressBar label="Workout consistency" value={analysis.analysis.workoutConsistency} tone="amber" />
              <ProgressBar label="Strength progression" value={analysis.analysis.strengthProgression} tone="rose" />
            </div>
          </section>

          <section className="grid gap-3 md:grid-cols-3">
            {[analysis.analysis.proteinInsight, analysis.analysis.workoutInsight, analysis.analysis.strengthInsight].map(
              (insight) => (
                <article className="panel p-4 text-sm leading-6 text-zinc-600 dark:text-zinc-300" key={insight}>
                  {insight}
                </article>
              )
            )}
          </section>
        </>
      )}
    </div>
  );
}
