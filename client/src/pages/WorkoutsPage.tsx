import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Dumbbell, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { formatFullDate, todayInputValue, toDateInputValue } from "../lib/format";
import type { Workout } from "../types/api";

type WorkoutsPageProps = {
  onChanged: () => void;
};

type WorkoutForm = {
  id?: string;
  exerciseName: string;
  sets: string;
  reps: string;
  weightKg: string;
  date: string;
};

const emptyForm = (): WorkoutForm => ({
  exerciseName: "",
  sets: "3",
  reps: "10",
  weightKg: "0",
  date: todayInputValue()
});

export function WorkoutsPage({ onChanged }: WorkoutsPageProps) {
  const { token } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [form, setForm] = useState<WorkoutForm>(() => emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.getWorkouts(token);
      setWorkouts(response.workouts);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load workouts");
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

    const payload = {
      exerciseName: form.exerciseName,
      sets: Number(form.sets),
      reps: Number(form.reps),
      weightKg: Number(form.weightKg),
      date: form.date
    };

    try {
      if (form.id) {
        await api.updateWorkout(token, form.id, payload);
      } else {
        await api.createWorkout(token, payload);
      }
      setForm(emptyForm());
      await load();
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save workout");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!token) return;
    setError("");
    try {
      await api.deleteWorkout(token, id);
      await load();
      onChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete workout");
    }
  }

  function editWorkout(workout: Workout) {
    setForm({
      id: workout.id,
      exerciseName: workout.exerciseName,
      sets: String(workout.sets),
      reps: String(workout.reps),
      weightKg: String(workout.weightKg),
      date: toDateInputValue(workout.date)
    });
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Workout Log"
        subtitle="Exercises, sets, reps, load, and training dates"
        action={
          form.id ? (
            <Button icon={<X className="h-4 w-4" />} onClick={() => setForm(emptyForm())} type="button" variant="secondary">
              Cancel Edit
            </Button>
          ) : null
        }
      />

      <form className="panel grid gap-4 p-5 md:grid-cols-6" onSubmit={handleSubmit}>
        <label className="md:col-span-2">
          <span className="label">Exercise</span>
          <input
            className="field mt-1"
            onChange={(event) => setForm((current) => ({ ...current, exerciseName: event.target.value }))}
            placeholder="Back Squat"
            required
            value={form.exerciseName}
          />
        </label>
        <label>
          <span className="label">Sets</span>
          <input
            className="field mt-1"
            min="1"
            onChange={(event) => setForm((current) => ({ ...current, sets: event.target.value }))}
            required
            type="number"
            value={form.sets}
          />
        </label>
        <label>
          <span className="label">Reps</span>
          <input
            className="field mt-1"
            min="1"
            onChange={(event) => setForm((current) => ({ ...current, reps: event.target.value }))}
            required
            type="number"
            value={form.reps}
          />
        </label>
        <label>
          <span className="label">Weight kg</span>
          <input
            className="field mt-1"
            min="0"
            onChange={(event) => setForm((current) => ({ ...current, weightKg: event.target.value }))}
            required
            step="0.5"
            type="number"
            value={form.weightKg}
          />
        </label>
        <label>
          <span className="label">Date</span>
          <input
            className="field mt-1"
            onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
            required
            type="date"
            value={form.date}
          />
        </label>
        <div className="md:col-span-6">
          <Button icon={form.id ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />} isLoading={saving}>
            {form.id ? "Save Workout" : "Add Workout"}
          </Button>
        </div>
      </form>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="h-64 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
      ) : workouts.length === 0 ? (
        <EmptyState icon={Dumbbell} title="No workouts yet" text="Your training history will appear here." />
      ) : (
        <section className="grid gap-3">
          {workouts.map((workout) => (
            <article className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between" key={workout.id}>
              <div>
                <p className="font-semibold text-zinc-950 dark:text-white">{workout.exerciseName}</p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {workout.sets} sets x {workout.reps} reps at {workout.weightKg} kg
                </p>
                <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">{formatFullDate(workout.date)}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="icon-button"
                  title="Edit workout"
                  aria-label="Edit workout"
                  type="button"
                  onClick={() => editWorkout(workout)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  className="icon-button hover:border-rose-500 hover:text-rose-700"
                  title="Delete workout"
                  aria-label="Delete workout"
                  type="button"
                  onClick={() => handleDelete(workout.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
