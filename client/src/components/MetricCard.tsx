import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/cn";

type MetricCardProps = {
  label: string;
  value: string;
  helper: string;
  icon: LucideIcon;
  tone: "teal" | "amber" | "rose" | "cyan";
};

const tones = {
  teal: "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-100",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-100",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-100",
  cyan: "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-100"
};

export function MetricCard({ label, value, helper, icon: Icon, tone }: MetricCardProps) {
  return (
    <article className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label">{label}</p>
          <p className="mt-2 text-2xl font-bold text-zinc-950 dark:text-white">{value}</p>
        </div>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", tones[tone])}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{helper}</p>
    </article>
  );
}
