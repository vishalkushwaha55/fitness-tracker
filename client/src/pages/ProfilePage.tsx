import { useEffect, useState, type FormEvent } from "react";
import { Save, UserRound } from "lucide-react";
import { Button } from "../components/Button";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { goalLabel } from "../lib/format";
import type { FitnessGoal } from "../types/api";

type ProfilePageProps = {
  onChanged: () => void;
};

type ProfileForm = {
  age: string;
  heightCm: string;
  weightKg: string;
  fitnessGoal: FitnessGoal;
  calorieGoal: string;
  proteinGoal: string;
};

const goals: FitnessGoal[] = ["LOSE_WEIGHT", "BUILD_MUSCLE", "MAINTAIN", "ENDURANCE", "GENERAL"];

export function ProfilePage({ onChanged }: ProfilePageProps) {
  const { refreshUser, token, user } = useAuth();
  const profile = user?.profile;
  const [form, setForm] = useState<ProfileForm>(() => ({
    age: "",
    heightCm: "",
    weightKg: "",
    fitnessGoal: "GENERAL",
    calorieGoal: "2200",
    proteinGoal: "150"
  }));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      age: profile?.age ? String(profile.age) : "",
      heightCm: profile?.heightCm ? String(profile.heightCm) : "",
      weightKg: profile?.weightKg ? String(profile.weightKg) : "",
      fitnessGoal: profile?.fitnessGoal ?? "GENERAL",
      calorieGoal: String(profile?.calorieGoal ?? 2200),
      proteinGoal: String(profile?.proteinGoal ?? 150)
    });
  }, [profile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await api.updateProfile(token, {
        age: form.age ? Number(form.age) : null,
        heightCm: form.heightCm ? Number(form.heightCm) : null,
        weightKg: form.weightKg ? Number(form.weightKg) : null,
        fitnessGoal: form.fitnessGoal,
        calorieGoal: Number(form.calorieGoal),
        proteinGoal: Number(form.proteinGoal)
      });
      await refreshUser();
      onChanged();
      setMessage("Profile saved");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Profile" subtitle="Body metrics, daily targets, and fitness goal" />

      <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="panel p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-100">
              <UserRound className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold text-zinc-950 dark:text-white">{user?.name}</p>
              <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{user?.email}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="label">Goal</p>
              <p className="mt-1 font-semibold">{goalLabel(form.fitnessGoal)}</p>
            </div>
            <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="label">Weight</p>
              <p className="mt-1 font-semibold">{form.weightKg ? `${form.weightKg} kg` : "Not set"}</p>
            </div>
            <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="label">Calories</p>
              <p className="mt-1 font-semibold">{form.calorieGoal} kcal</p>
            </div>
            <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="label">Protein</p>
              <p className="mt-1 font-semibold">{form.proteinGoal} g</p>
            </div>
          </div>
        </div>

        <form className="panel grid gap-4 p-5 sm:grid-cols-2" onSubmit={handleSubmit}>
          <label>
            <span className="label">Age</span>
            <input
              className="field mt-1"
              max="120"
              min="13"
              onChange={(event) => setForm((current) => ({ ...current, age: event.target.value }))}
              type="number"
              value={form.age}
            />
          </label>
          <label>
            <span className="label">Height cm</span>
            <input
              className="field mt-1"
              max="260"
              min="80"
              onChange={(event) => setForm((current) => ({ ...current, heightCm: event.target.value }))}
              step="0.1"
              type="number"
              value={form.heightCm}
            />
          </label>
          <label>
            <span className="label">Weight kg</span>
            <input
              className="field mt-1"
              max="400"
              min="25"
              onChange={(event) => setForm((current) => ({ ...current, weightKg: event.target.value }))}
              step="0.1"
              type="number"
              value={form.weightKg}
            />
          </label>
          <label>
            <span className="label">Fitness goal</span>
            <select
              className="field mt-1"
              onChange={(event) =>
                setForm((current) => ({ ...current, fitnessGoal: event.target.value as FitnessGoal }))
              }
              value={form.fitnessGoal}
            >
              {goals.map((goal) => (
                <option key={goal} value={goal}>
                  {goalLabel(goal)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Calorie goal</span>
            <input
              className="field mt-1"
              max="10000"
              min="800"
              onChange={(event) => setForm((current) => ({ ...current, calorieGoal: event.target.value }))}
              required
              type="number"
              value={form.calorieGoal}
            />
          </label>
          <label>
            <span className="label">Protein goal g</span>
            <input
              className="field mt-1"
              max="500"
              min="20"
              onChange={(event) => setForm((current) => ({ ...current, proteinGoal: event.target.value }))}
              required
              step="0.1"
              type="number"
              value={form.proteinGoal}
            />
          </label>

          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200 sm:col-span-2">
              {error}
            </div>
          ) : null}
          {message ? (
            <div className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 text-sm text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100 sm:col-span-2">
              {message}
            </div>
          ) : null}

          <div className="sm:col-span-2">
            <Button icon={<Save className="h-4 w-4" />} isLoading={saving}>
              Save Profile
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
