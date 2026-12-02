"use client";

import Link from "next/link";
import { CompareIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useCompareStore } from "@/stores/useCompareStore";
import { CompareCountBadge } from "./CompareCountBadge";

type Props = {
  className?: string;
};

export function CompareHeaderLink({ className }: Props) {
  const count = useCompareStore((s) => s.count);

  return (
    <Link
      href="/compare"
      aria-label={
        count > 0 ? `Сравнение, в сравнении: ${count}` : "Сравнение"
      }
      title="Сравнение"
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-hover",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span className="relative inline-flex">
        <CompareIcon className="h-5 w-5" />
        <span className="absolute -right-2 -top-2">
          <CompareCountBadge />
        </span>
      </span>
    </Link>
  );
}
