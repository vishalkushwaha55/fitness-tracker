import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ClipboardList, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { todayInputValue } from "../lib/format";
import type { WorkoutTemplate } from "../types/api";

type TemplatesPageProps = {
  onChanged: () => void;
};

type ExerciseForm = {
  exerciseName: string;
  sets: string;
  reps: string;
  weightKg: string;
  notes: string;
};

type TemplateForm = {
  id?: string;
  name: string;
  notes: string;
  exercises: ExerciseForm[];
};

const blankExercise = (): ExerciseForm => ({
  exerciseName: "",
  sets: "3",
  reps: "10",
  weightKg: "",
  notes: ""
});

const blankForm = (): TemplateForm => ({
  name: "",
  notes: "",
  exercises: [blankExercise()]
});

export function TemplatesPage({ onChanged }: TemplatesPageProps) {
  const { token } = useAuth();
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [form, setForm] = useState<TemplateForm>(() => blankForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.getTemplates(token);
      setTemplates(response.templates);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load templates");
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
      name: form.name,
      notes: form.notes || null,
      exercises: form.exercises.map((exercise, index) => ({
        exerciseName: exercise.exerciseName,
        sets: Number(exercise.sets),
        reps: Number(exercise.reps),
        weightKg: exercise.weightKg ? Number(exercise.weightKg) : null,
        notes: exercise.notes || null,
        order: index + 1
      }))
    };

    try {
      if (form.id) {
        await api.updateTemplate(token, form.id, payload);
      } else {
        await api.createTemplate(token, payload);
      }
      setForm(blankForm());
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save template");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTemplate(id: string) {
    if (!token) return;
    setError("");
    try {
      await api.deleteTemplate(token, id);
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete template");
    }
  }

  async function logTemplate(template: WorkoutTemplate) {
    if (!token) return;
    setError("");
    try {
      await Promise.all(
        template.exercises.map((exercise) =>
          api.createWorkout(token, {
            exerciseName: exercise.exerciseName,
            sets: exercise.sets,
            reps: exercise.reps,
            weightKg: exercise.weightKg ?? 0,
            date: todayInputValue()
          })
        )
      );
      onChanged();
    } catch (logError) {
      setError(logError instanceof Error ? logError.message : "Unable to log template");
    }
  }

  function editTemplate(template: WorkoutTemplate) {
    setForm({
      id: template.id,
      name: template.name,
      notes: template.notes ?? "",
      exercises: template.exercises.map((exercise) => ({
        exerciseName: exercise.exerciseName,
        sets: String(exercise.sets),
        reps: String(exercise.reps),
        weightKg: exercise.weightKg === null ? "" : String(exercise.weightKg),
        notes: exercise.notes ?? ""
      }))
    });
  }

  function updateExercise(index: number, patch: Partial<ExerciseForm>) {
    setForm((current) => ({
      ...current,
      exercises: current.exercises.map((exercise, exerciseIndex) =>
        exerciseIndex === index ? { ...exercise, ...patch } : exercise
      )
    }));
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Workout Templates"
        subtitle="Custom routines saved exactly how you train"
        action={
          form.id ? (
            <Button icon={<X className="h-4 w-4" />} onClick={() => setForm(blankForm())} type="button" variant="secondary">
              Cancel Edit
            </Button>
          ) : null
        }
      />

      <form className="panel space-y-4 p-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
          <label>
            <span className="label">Routine name</span>
            <input
              className="field mt-1"
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
              value={form.name}
            />
          </label>
          <label>
            <span className="label">Notes</span>
            <input
              className="field mt-1"
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              value={form.notes}
            />
          </label>
        </div>

        <div className="space-y-3">
          {form.exercises.map((exercise, index) => (
            <div className="grid gap-3 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800 md:grid-cols-[1.5fr_0.6fr_0.6fr_0.8fr_1fr_auto]" key={index}>
              <input
                className="field"
                onChange={(event) => updateExercise(index, { exerciseName: event.target.value })}
                placeholder="Exercise"
                required
                value={exercise.exerciseName}
              />
              <input
                className="field"
                min="1"
                onChange={(event) => updateExercise(index, { sets: event.target.value })}
                required
                type="number"
                value={exercise.sets}
              />
              <input
                className="field"
                min="1"
                onChange={(event) => updateExercise(index, { reps: event.target.value })}
                required
                type="number"
                value={exercise.reps}
              />
              <input
                className="field"
                min="0"
                onChange={(event) => updateExercise(index, { weightKg: event.target.value })}
                placeholder="kg"
                step="0.5"
                type="number"
                value={exercise.weightKg}
              />
              <input
                className="field"
                onChange={(event) => updateExercise(index, { notes: event.target.value })}
                placeholder="Notes"
                value={exercise.notes}
              />
              <button
                className="icon-button"
                disabled={form.exercises.length === 1}
                title="Remove exercise"
                aria-label="Remove exercise"
                type="button"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    exercises: current.exercises.filter((_, exerciseIndex) => exerciseIndex !== index)
                  }))
                }
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button icon={form.id ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />} isLoading={saving}>
            {form.id ? "Save Routine" : "Save Routine"}
          </Button>
          <Button
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setForm((current) => ({ ...current, exercises: [...current.exercises, blankExercise()] }))}
            type="button"
            variant="secondary"
          >
            Add Exercise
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
      ) : templates.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No routines saved" text="Your custom templates will appear here." />
      ) : (
        <section className="grid gap-3 lg:grid-cols-2">
          {templates.map((template) => (
            <article className="panel p-4" key={template.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-zinc-950 dark:text-white">{template.name}</h2>
                  {template.notes ? <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{template.notes}</p> : null}
                </div>
                <div className="flex gap-2">
                  <button className="icon-button" title="Edit routine" aria-label="Edit routine" type="button" onClick={() => editTemplate(template)}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button className="icon-button hover:border-rose-500 hover:text-rose-700" title="Delete routine" aria-label="Delete routine" type="button" onClick={() => deleteTemplate(template.id)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {template.exercises.map((exercise) => (
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800" key={exercise.id}>
                    <span className="font-medium text-zinc-800 dark:text-zinc-100">{exercise.exerciseName}</span>
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {exercise.sets} x {exercise.reps}
                      {exercise.weightKg ? ` @ ${exercise.weightKg} kg` : ""}
                    </span>
                  </div>
                ))}
              </div>
              <Button className="mt-4 w-full" onClick={() => logTemplate(template)} type="button" variant="secondary">
                Log Today
              </Button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
