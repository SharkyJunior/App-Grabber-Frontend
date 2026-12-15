import { cn, pushCurrentHistory } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
//import type { StoreResult } from "./types";
import type { App, StoreResult } from "@/lib/api/apps";
import Image from "next/image";
import Link from "next/link";
import { STORE_LABELS } from "../AppDetail/types";

type ResultCardProps = {
  app: App;
  className?: string;
  variant?: "search" | "favorite";
  onRemoveFromFavs?: (packageName: string) => void;
};

export function ResultCard({
  app,
  className,
  variant = "search",
  onRemoveFromFavs,
}: ResultCardProps) {
  const handleRemoveFromFavs = () => {
    onRemoveFromFavs?.(app.package_name);
    pushCurrentHistory();
  };

  return (
    <article
      className={cn(
        "rounded-2xl border border-border bg-card p-4 sm:p-6",
        className,
      )}
    >
      <div className="flex w-full min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <div className="flex w-full min-w-0 flex-1 flex-row gap-3 sm:gap-5">
          {app.icon_url ? (
            <Image
              className="h-16 w-16 shrink-0 self-start rounded-2xl shadow-lg sm:h-24 sm:w-24"
              src={app.icon_url}
              width={96}
              height={96}
              alt=""
            />
          ) : (
            <div
              className={cn(
                "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold sm:h-24 sm:w-24 sm:text-4xl",
                "bg-accent-subtle text-accent",
              )}
              aria-hidden="true"
            >
              {app.name[0]}
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3">
            <div className="flex min-w-0 flex-col">
              <h3 className="line-clamp-2 text-lg font-bold leading-tight text-foreground sm:line-clamp-none sm:truncate sm:text-2xl">
                <Link
                  href={`/apps/${app.package_name}`}
                  onClick={pushCurrentHistory}
                >
                  {app.name}
                </Link>
              </h3>
              <p className="line-clamp-2 text-sm text-muted-text sm:line-clamp-none sm:truncate sm:text-base">
                {app.developer}
              </p>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
              <span className="break-all font-mono text-sm text-foreground sm:truncate sm:text-base">
                {app.package_name}
              </span>
              <span className="shrink-0 rounded-full bg-surface-muted px-3 py-1 text-xs text-muted-text sm:text-sm">
                {app.category}
              </span>
            </div>

            <span className="flex items-center gap-1 text-sm text-foreground sm:text-base">
              <StarIcon className="h-4 w-4 text-rating sm:h-5 sm:w-5" />
              {app.rating.toString().replace(".", ",")}
            </span>

            {variant === "search" && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {app.stores.map((store) => (
                  <StorePill key={store.store} storeResult={store} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:self-start">
          <Link
            href={`/apps/${app.package_name}`}
            //target="_blank"
            onClick={pushCurrentHistory}
            className="w-full sm:w-auto"
          >
            <Button className="w-full bg-accent px-6 py-3 text-base font-bold text-accent-foreground hover:bg-accent-hover sm:w-auto">
              Открыть
            </Button>
          </Link>

          {variant === "favorite" && (
            <Button
              onClick={handleRemoveFromFavs}
              className="w-full border border-error bg-card px-6 py-3 text-base font-bold text-error hover:bg-error/10 sm:w-auto"
            >
              Удалить
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function StorePill({ storeResult }: { storeResult: StoreResult }) {
  const { store, status } = storeResult;

  const base =
    "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium";

  if (status === "ok") {
    return (
      <span className={cn(base, "border border-success text-success")}>
        <span className="h-2.5 w-2.5 rounded-full bg-success" />
        {STORE_LABELS[store]}
      </span>
    );
  }

  if (status === "searching") {
    return (
      <span
        className={cn(
          base,
          "border border-dashed border-border-strong text-muted-text",
        )}
      >
        <DiamondIcon className="h-3.5 w-3.5" />
        {store} · ищем...
      </span>
    );
  }

  return (
    <span className={cn(base, "border border-border text-muted-text")}>
      <span className="h-2.5 w-2.5 rounded-full bg-border" />
      {STORE_LABELS[store]}
    </span>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9 4.8 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
    </svg>
  );
}

function DiamondIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path d="M10 2l6 8-6 8-6-8 6-8z" />
    </svg>
  );
}
