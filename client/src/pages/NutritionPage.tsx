import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Salad, Save, Trash2, X } from "lucide-react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { formatFullDate, todayInputValue, toDateInputValue } from "../lib/format";
import type { NutritionEntry } from "../types/api";

type NutritionPageProps = {
  onChanged: () => void;
};

type NutritionForm = {
  id?: string;
  date: string;
  calories: string;
  proteinG: string;
  carbsG: string;
  fatsG: string;
};

const emptyForm = (): NutritionForm => ({
  date: todayInputValue(),
  calories: "500",
  proteinG: "35",
  carbsG: "50",
  fatsG: "15"
});

export function NutritionPage({ onChanged }: NutritionPageProps) {
  const { token } = useAuth();
  const [entries, setEntries] = useState<NutritionEntry[]>([]);
  const [form, setForm] = useState<NutritionForm>(() => emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.getNutrition(token);
      setEntries(response.entries);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load nutrition");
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
      date: form.date,
      calories: Number(form.calories),
      proteinG: Number(form.proteinG),
      carbsG: Number(form.carbsG),
      fatsG: Number(form.fatsG)
    };

    try {
      if (form.id) {
        await api.updateNutrition(token, form.id, payload);
      } else {
        await api.createNutrition(token, payload);
      }
      setForm(emptyForm());
      await load();
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save nutrition");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!token) return;
    setError("");
    try {
      await api.deleteNutrition(token, id);
      await load();
      onChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete entry");
    }
  }

  function editEntry(entry: NutritionEntry) {
    setForm({
      id: entry.id,
      date: toDateInputValue(entry.date),
      calories: String(entry.calories),
      proteinG: String(entry.proteinG),
      carbsG: String(entry.carbsG),
      fatsG: String(entry.fatsG)
    });
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Nutrition"
        subtitle="Daily calories, protein, carbs, and fats"
        action={
          form.id ? (
            <Button icon={<X className="h-4 w-4" />} onClick={() => setForm(emptyForm())} type="button" variant="secondary">
              Cancel Edit
            </Button>
          ) : null
        }
      />

      <form className="panel grid gap-4 p-5 md:grid-cols-6" onSubmit={handleSubmit}>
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
        <label>
          <span className="label">Calories</span>
          <input
            className="field mt-1"
            min="0"
            onChange={(event) => setForm((current) => ({ ...current, calories: event.target.value }))}
            required
            type="number"
            value={form.calories}
          />
        </label>
        <label>
          <span className="label">Protein g</span>
          <input
            className="field mt-1"
            min="0"
            onChange={(event) => setForm((current) => ({ ...current, proteinG: event.target.value }))}
            required
            step="0.1"
            type="number"
            value={form.proteinG}
          />
        </label>
        <label>
          <span className="label">Carbs g</span>
          <input
            className="field mt-1"
            min="0"
            onChange={(event) => setForm((current) => ({ ...current, carbsG: event.target.value }))}
            required
            step="0.1"
            type="number"
            value={form.carbsG}
          />
        </label>
        <label>
          <span className="label">Fats g</span>
          <input
            className="field mt-1"
            min="0"
            onChange={(event) => setForm((current) => ({ ...current, fatsG: event.target.value }))}
            required
            step="0.1"
            type="number"
            value={form.fatsG}
          />
        </label>
        <div className="flex items-end">
          <Button
            className="w-full"
            icon={form.id ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            isLoading={saving}
          >
            {form.id ? "Save" : "Add"}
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
      ) : entries.length === 0 ? (
        <EmptyState icon={Salad} title="No nutrition entries yet" text="Meals and macro totals will appear here." />
      ) : (
        <section className="grid gap-3">
          {entries.map((entry) => (
            <article className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between" key={entry.id}>
              <div>
                <p className="font-semibold text-zinc-950 dark:text-white">{entry.calories} kcal</p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {Math.round(entry.proteinG)} g protein, {Math.round(entry.carbsG)} g carbs, {Math.round(entry.fatsG)} g fats
                </p>
                <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">{formatFullDate(entry.date)}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="icon-button"
                  title="Edit nutrition entry"
                  aria-label="Edit nutrition entry"
                  type="button"
                  onClick={() => editEntry(entry)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  className="icon-button hover:border-rose-500 hover:text-rose-700"
                  title="Delete nutrition entry"
                  aria-label="Delete nutrition entry"
                  type="button"
                  onClick={() => handleDelete(entry.id)}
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
