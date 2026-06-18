import { useState, type FormEvent } from "react";
import { Activity, Dumbbell, Flame, Salad } from "lucide-react";
import { Button } from "../components/Button";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";

type AuthPageProps = {
  isDark: boolean;
  onToggleTheme: () => void;
};

export function AuthPage({ isDark, onToggleTheme }: AuthPageProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    try {
      if (mode === "register") {
        await register(String(form.get("name")), email, password);
      } else {
        await login(email, password);
      }
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase text-brand-700 dark:text-brand-100">
                Fitness Tracker
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Training, food, and progress</p>
            </div>
          </div>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </header>

        <section className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div>
              <h1 className="max-w-xl text-4xl font-black leading-tight text-zinc-950 dark:text-white sm:text-5xl">
                Fitness Tracker
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-300">
                A focused training workspace for workouts, nutrition, body metrics, and progress charts.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: Dumbbell, label: "Workout logs", color: "text-brand-700 bg-brand-50 dark:bg-brand-500/10" },
                { icon: Salad, label: "Macro tracking", color: "text-cyan-700 bg-cyan-50 dark:bg-cyan-500/10" },
                { icon: Flame, label: "Daily streaks", color: "text-amber-700 bg-amber-50 dark:bg-amber-500/10" }
              ].map((item) => (
                <div className="panel p-4" key={item.label}>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.color}`}>
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <form className="panel p-5 sm:p-6" onSubmit={handleSubmit}>
            <div className="mb-5 flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
              <button
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-white"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
                type="button"
                onClick={() => setMode("login")}
              >
                Login
              </button>
              <button
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-white"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
                type="button"
                onClick={() => setMode("register")}
              >
                Register
              </button>
            </div>

            <div className="space-y-4">
              {mode === "register" ? (
                <label className="block">
                  <span className="label">Name</span>
                  <input className="field mt-1" name="name" autoComplete="name" required minLength={2} />
                </label>
              ) : null}

              <label className="block">
                <span className="label">Email</span>
                <input className="field mt-1" name="email" type="email" autoComplete="email" required />
              </label>

              <label className="block">
                <span className="label">Password</span>
                <input
                  className="field mt-1"
                  name="password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={8}
                />
              </label>

              {error ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                  {error}
                </div>
              ) : null}

              <Button className="w-full" isLoading={loading} type="submit">
                {mode === "login" ? "Login" : "Create Account"}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
