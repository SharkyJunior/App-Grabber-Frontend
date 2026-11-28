"use client";

import { cn } from "@/lib/utils";
import { StoreKind } from "./types";

type StoreTabsProps = {
  stores: { value: StoreKind; label: string }[];
  active: string;
  onChange: (value: StoreKind) => void;
  className?: string;
  size?: "default" | "compact";
};

export function StoreTabs({
  stores,
  active,
  onChange,
  className,
  size = "default",
}: StoreTabsProps) {
  const isCompact = size === "compact";

  return (
    <div
      role="tablist"
      className={cn(
        "flex w-full items-center overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        isCompact ? "gap-5 px-0" : "gap-10 px-2",
        className,
      )}
    >
      {stores.map((store) => {
        const isActive = store.value === active;
        return (
          <button
            key={store.value}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(store.value)}
            className={cn(
              "relative shrink-0 font-semibold transition-colors hover:cursor-pointer",
              "min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0",
              isCompact ? "py-2 text-sm" : "py-4 text-lg",
              "after:absolute after:left-0 after:right-0 after:-bottom-px after:h-0.75 after:rounded-full after:transition-colors",
              isActive
                ? "text-foreground after:bg-accent"
                : "text-muted-text hover:text-foreground after:bg-transparent",
            )}
          >
            {store.label}
          </button>
        );
      })}
    </div>
  );
}