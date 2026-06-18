import { useState } from "react";
import {
  Activity,
  BarChart3,
  Bot,
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Salad,
  Scale,
  Trophy,
  UserRound
} from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/cn";
import { AnalysisPage } from "./AnalysisPage";
import { BodyPage } from "./BodyPage";
import { DashboardPage } from "./DashboardPage";
import { NutritionPage } from "./NutritionPage";
import { ProfilePage } from "./ProfilePage";
import { ProgressPage } from "./ProgressPage";
import { RecordsPage } from "./RecordsPage";
import { TemplatesPage } from "./TemplatesPage";
import { WorkoutsPage } from "./WorkoutsPage";

type View =
  | "dashboard"
  | "workouts"
  | "templates"
  | "nutrition"
  | "body"
  | "progress"
  | "records"
  | "analysis"
  | "profile";

type AppShellProps = {
  isDark: boolean;
  onToggleTheme: () => void;
};

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "workouts", label: "Workouts", icon: Dumbbell },
  { id: "templates", label: "Templates", icon: ClipboardList },
  { id: "nutrition", label: "Nutrition", icon: Salad },
  { id: "body", label: "Body", icon: Scale },
  { id: "progress", label: "Progress", icon: BarChart3 },
  { id: "records", label: "Records", icon: Trophy },
  { id: "analysis", label: "Analysis", icon: Bot },
  { id: "profile", label: "Profile", icon: UserRound }
] satisfies Array<{ id: View; label: string; icon: typeof LayoutDashboard }>;

export function AppShell({ isDark, onToggleTheme }: AppShellProps) {
  const { logout, user } = useAuth();
  const [view, setView] = useState<View>("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey((key) => key + 1);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl lg:gap-6 lg:px-6">
        <aside className="hidden w-64 shrink-0 border-r border-zinc-200 py-6 dark:border-zinc-800 lg:block">
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase text-brand-700 dark:text-brand-100">
                Fitness Tracker
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{user?.name}</p>
            </div>
          </div>

          <nav className="space-y-1 px-2">
            {navItems.map((item) => (
              <button
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                  view === item.id
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-100"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
                )}
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-50/95 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 sm:px-6 lg:px-0">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-brand-700 dark:text-brand-100">
                  {navItems.find((item) => item.id === view)?.label}
                </p>
                <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{user?.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
                <button
                  className="icon-button"
                  title="Log out"
                  aria-label="Log out"
                  type="button"
                  onClick={logout}
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-0 lg:pb-8">
            {view === "dashboard" ? <DashboardPage refreshKey={refreshKey} /> : null}
            {view === "workouts" ? <WorkoutsPage onChanged={refresh} /> : null}
            {view === "templates" ? <TemplatesPage onChanged={refresh} /> : null}
            {view === "nutrition" ? <NutritionPage onChanged={refresh} /> : null}
            {view === "body" ? <BodyPage onChanged={refresh} /> : null}
            {view === "progress" ? <ProgressPage refreshKey={refreshKey} /> : null}
            {view === "records" ? <RecordsPage onChanged={refresh} /> : null}
            {view === "analysis" ? <AnalysisPage refreshKey={refreshKey} /> : null}
            {view === "profile" ? <ProfilePage onChanged={refresh} /> : null}
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 px-2 py-2 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 lg:hidden">
        <div className="flex gap-1 overflow-x-auto pb-1">
          {navItems.map((item) => (
            <button
              className={cn(
                "flex min-h-12 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-semibold transition",
                view === item.id
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-100"
                  : "text-zinc-500 dark:text-zinc-400"
              )}
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
