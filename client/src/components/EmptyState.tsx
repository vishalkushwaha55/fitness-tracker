import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export function EmptyState({ icon: Icon, title, text }: EmptyStateProps) {
  return (
    <div className="panel flex min-h-40 flex-col items-center justify-center p-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{text}</p>
    </div>
  );
}
