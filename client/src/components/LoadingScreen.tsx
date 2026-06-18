import { Activity } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Activity className="h-5 w-5 animate-pulse text-brand-600" aria-hidden="true" />
        <span className="text-sm font-semibold">Loading Fitness Tracker</span>
      </div>
    </div>
  );
}
