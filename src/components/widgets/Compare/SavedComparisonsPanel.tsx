"use client";

import { Button } from "@/components/ui/Button";
import { Error as ErrorView } from "@/components/ui/Error";
import { Spinner } from "@/components/ui/Spinner";
import type { FavoriteComparison } from "@/lib/api/compare";
import { getStoreLabel } from "@/lib/compare-utils";
import { formatRussianRelative } from "@/lib/utils";

type Props = {
  items: FavoriteComparison[] | null;
  loading: boolean;
  error: string | null;
  busyId: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onRetry: () => void;
};

export function SavedComparisonsPanel({
  items,
  loading,
  error,
  busyId,
  onOpen,
  onDelete,
  onRetry,
}: Props) {
  return (
    <div
      id="saved-comparisons"
      className="rounded-xl border border-border bg-surface p-4"
    >
      <h3 className="text-base font-semibold text-foreground">
        Сохранённые сравнения
      </h3>

      {loading && (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      )}

      {!loading && error && (
        <div className="mt-3 rounded-xl border border-error-border bg-error-subtle p-4">
          <ErrorView text={error} />
          <Button variant="secondary" className="mt-3" onClick={onRetry}>
            Повторить
          </Button>
        </div>
      )}

      {!loading && !error && items && items.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-text sm:text-left">
          Пока нет сохранённых сравнений.
        </p>
      )}

      {!loading && !error && items && items.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {items.map((comparison) => (
            <li
              key={comparison.id}
              className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {formatRussianRelative(comparison.saved_at, true)}
                </p>
                <p className="mt-1 text-xs text-muted-text">
                  Приложений: {comparison.items.length}
                </p>
                <p className="mt-1 wrap-break-word text-xs text-muted-text">
                  {comparison.items
                    .map(
                      (item) =>
                        `${getStoreLabel(item.store)}: ${item.package_name}`,
                    )
                    .join(", ")}
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button
                  variant="secondary"
                  onClick={() => onOpen(comparison.id)}
                  disabled={busyId !== null}
                  aria-busy={busyId === comparison.id}
                >
                  {busyId === comparison.id ? "Открытие…" : "Открыть"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => onDelete(comparison.id)}
                  disabled={busyId !== null}
                >
                  Удалить
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
