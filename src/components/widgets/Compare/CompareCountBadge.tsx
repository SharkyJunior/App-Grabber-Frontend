"use client";

import { cn } from "@/lib/utils";
import { useCompareStore } from "@/stores/useCompareStore";

type Props = {
  className?: string;
};

export function CompareCountBadge({ className }: Props) {
  const count = useCompareStore((s) => s.count);

  if (count <= 0) return null;

  return (
    <span
      aria-label={`В сравнении: ${count}`}
      title={`В сравнении: ${count}`}
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent-subtle px-1.5 text-xs font-semibold leading-none text-accent",
        className,
      )}
    >
      {count}
    </span>
  );
}
