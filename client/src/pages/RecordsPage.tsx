import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Medal, Plus, Trophy, Trash2 } from "lucide-react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { cn } from "../lib/cn";
import { formatFullDate, todayInputValue } from "../lib/format";
import type { BestRecord, PersonalRecord } from "../types/api";

type RecordsPageProps = {
  onChanged: () => void;
};

export function RecordsPage({ onChanged }: RecordsPageProps) {
  const { token } = useAuth();
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [bestByExercise, setBestByExercise] = useState<BestRecord[]>([]);
  const [form, setForm] = useState({
    exerciseName: "",
    weightKg: "",
    reps: "1",
    date: todayInputValue(),
    notes: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.getRecords(token);
      setRecords(response.records);
      setBestByExercise(response.bestByExercise);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load records");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setError("");
    try {
      await api.createRecord(token, {
        exerciseName: form.exerciseName,
        weightKg: Number(form.weightKg),
        reps: Number(form.reps),
        date: form.date,
        notes: form.notes || null
      });
      setForm({ exerciseName: "", weightKg: "", reps: "1", date: todayInputValue(), notes: "" });
      await load();
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save PR");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(id: string) {
    if (!token) return;
    setError("");
    try {
      await api.deleteRecord(token, id);
      await load();
      onChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete PR");
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Personal Records" subtitle="Exercise PR history and strength progression" />

      <form className="panel grid gap-3 p-5 md:grid-cols-[1.4fr_0.8fr_0.7fr_1fr_1.2fr_auto]" onSubmit={handleSubmit}>
        <input
          className="field"
          onChange={(event) => setForm((current) => ({ ...current, exerciseName: event.target.value }))}
          placeholder="Exercise"
          required
          value={form.exerciseName}
        />
        <input
          className="field"
          min="0"
          onChange={(event) => setForm((current) => ({ ...current, weightKg: event.target.value }))}
          placeholder="kg"
          required
          step="0.5"
          type="number"
          value={form.weightKg}
        />
        <input
          className="field"
          min="1"
          onChange={(event) => setForm((current) => ({ ...current, reps: event.target.value }))}
          required
          type="number"
          value={form.reps}
        />
        <input
          className="field"
          onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
          required
          type="date"
          value={form.date}
        />
        <input
          className="field"
          onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          placeholder="Notes"
          value={form.notes}
        />
        <Button icon={<Plus className="h-4 w-4" />} isLoading={saving}>
          Save
        </Button>
      </form>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="label">Best lifts</p>
              <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">{bestByExercise.length} exercises</h2>
            </div>
            <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            {bestByExercise.length === 0 ? (
              <EmptyState icon={Trophy} title="No PRs yet" text="Your best lifts will appear here." />
            ) : (
              bestByExercise.map((best) => (
                <div className="flex items-center justify-between rounded-lg bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800" key={best.exerciseName}>
                  <span className="font-semibold">{best.exerciseName}</span>
                  <span className="text-zinc-500 dark:text-zinc-400">{best.oneRepMaxKg} kg e1RM</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="h-64 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          ) : records.length === 0 ? (
            <EmptyState icon={Medal} title="No PR history" text="Logged records will appear here." />
          ) : (
            records.map((record) => (
              <article
                className={cn(
                  "panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between",
                  record.isNewPr && "border-amber-300 bg-amber-50/60 dark:border-amber-500/50 dark:bg-amber-500/10"
                )}
                key={record.id}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-zinc-950 dark:text-white">{record.exerciseName}</p>
                    {record.isNewPr ? (
                      <span className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-100">
                        New PR
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    {record.weightKg} kg x {record.reps} reps, {record.oneRepMaxKg} kg e1RM
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">{formatFullDate(record.date)}</p>
                </div>
                <button className="icon-button hover:border-rose-500 hover:text-rose-700" title="Delete PR" aria-label="Delete PR" type="button" onClick={() => deleteRecord(record.id)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
