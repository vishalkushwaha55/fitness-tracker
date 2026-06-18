import { cn } from "../lib/cn";

type ProgressBarProps = {
  value: number;
  label: string;
  tone?: "teal" | "amber" | "rose" | "cyan";
};

const tones = {
  teal: "bg-brand-600",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  cyan: "bg-cyan-500"
};

export function ProgressBar({ value, label, tone = "teal" }: ProgressBarProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-zinc-700 dark:text-zinc-200">{label}</span>
        <span className="text-zinc-500 dark:text-zinc-400">{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
        <div
          className={cn("h-full rounded-lg transition-all", tones[tone])}
          style={{ width: `${Math.max(0, Math.min(value, 100))}%` }}
        />
      </div>
    </div>
  );
}
