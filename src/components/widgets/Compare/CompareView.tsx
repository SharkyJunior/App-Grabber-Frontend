"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AddToSavedIcon,
  CompareIcon,
  FavoriteOnIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Error as ErrorView } from "@/components/ui/Error";
import type {
  CompareItem,
  FavoriteComparison,
  FavoriteComparisonDetail,
} from "@/lib/api/compare";
import {
  deleteFavoriteComparison,
  fetchFavoriteComparison,
  fetchFavoriteComparisons,
  removeComparisonItem,
  saveFavoriteComparison,
} from "@/lib/api/compare";
import { ApiError } from "@/lib/api/client";
import { compareItemKey, getComparableItems } from "@/lib/compare-utils";
import { cn, formatRussianRelative } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCompareStore } from "@/stores/useCompareStore";
import { showToast } from "@/components/widgets/ToastProvider/toast-manager";
import { CompareTable } from "./CompareTable";
import { SavedComparisonsPanel } from "./SavedComparisonsPanel";

const primaryLinkClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const actionButtonClass =
  "inline-flex min-h-11 items-center gap-1 rounded-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0";

export function CompareView() {
  const authStatus = useAuthStore((s) => s.status);
  const items = useCompareStore((s) => s.items);
  const loaded = useCompareStore((s) => s.loaded);
  const status = useCompareStore((s) => s.status);
  const error = useCompareStore((s) => s.error);
  const refresh = useCompareStore((s) => s.refresh);
  const setItems = useCompareStore((s) => s.setItems);

  const [showDifferences, setShowDifferences] = useState(false);
  const [busyKeys, setBusyKeys] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [savedItems, setSavedItems] = useState<FavoriteComparison[] | null>(
    null,
  );
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [savedBusyId, setSavedBusyId] = useState<string | null>(null);
  const [savedDetail, setSavedDetail] =
    useState<FavoriteComparisonDetail | null>(null);

  useEffect(() => {
    if (authStatus === "authenticated") void refresh();
  }, [authStatus, refresh]);

  const displayedItems = savedDetail ? savedDetail.items : items;
  const comparableCount = getComparableItems(displayedItems).length;
  const canShowDifferences = comparableCount >= 2;

  const handleRemove = async (item: CompareItem) => {
    const key = compareItemKey(item);
    if (busyKeys.has(key)) return;

    const previous = useCompareStore.getState().items;
    const previousIndex = previous.findIndex(
      (entry) => compareItemKey(entry) === key,
    );

    setBusyKeys((current) => {
      const next = new Set(current);
      next.add(key);
      return next;
    });
    setItems(previous.filter((entry) => compareItemKey(entry) !== key));

    try {
      await removeComparisonItem(item.store, item.package_name);
    } catch (e) {
      // Возвращаем только эту колонку, не затирая другие параллельные удаления.
      const current = useCompareStore.getState().items;
      if (!current.some((entry) => compareItemKey(entry) === key)) {
        const restored = [...current];
        restored.splice(
          previousIndex >= 0
            ? Math.min(previousIndex, restored.length)
            : restored.length,
          0,
          item,
        );
        setItems(restored);
      }

      if (e instanceof ApiError && e.status === 401) {
        showToast("Войдите, чтобы сравнивать приложения", "error");
      } else {
        showToast(
          "Не удалось удалить приложение из сравнения. Попробуйте позже.",
          "error",
        );
      }
    } finally {
      setBusyKeys((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
    }
  };

  const loadSavedComparisons = async () => {
    if (savedLoading) return;

    setSavedLoading(true);
    setSavedError(null);

    try {
      const data = await fetchFavoriteComparisons({ limit: 100 });
      setSavedItems(data.items);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        showToast(
          "Войдите, чтобы просматривать сохранённые сравнения",
          "error",
        );
      } else {
        setSavedError(
          e instanceof Error
            ? e.message
            : "Не удалось загрузить сохранённые сравнения",
        );
      }
    } finally {
      setSavedLoading(false);
    }
  };

  const handleToggleSaved = () => {
    const next = !savedOpen;
    setSavedOpen(next);

    if (next && savedItems === null && !savedLoading) {
      void loadSavedComparisons();
    }
  };

  const handleSave = async () => {
    if (saving || items.length === 0) return;

    setSaving(true);

    try {
      const saved = await saveFavoriteComparison(
        items.map(({ store, package_name }) => ({ store, package_name })),
      );

      setSavedItems((current) => {
        if (!current) return current;
        return [saved, ...current.filter((entry) => entry.id !== saved.id)];
      });
      showToast("Сравнение сохранено");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        showToast("Войдите, чтобы сохранять сравнения", "error");
      } else {
        showToast("Не удалось сохранить сравнение. Попробуйте позже.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSaved = async (id: string) => {
    if (savedBusyId) return;

    setSavedBusyId(id);

    try {
      const detail = await fetchFavoriteComparison(id);
      setSavedDetail(detail);
      setSavedOpen(false);
      setShowDifferences(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        showToast("Войдите, чтобы открыть сохранённое сравнение", "error");
      } else {
        showToast(
          "Не удалось открыть сохранённое сравнение. Попробуйте позже.",
          "error",
        );
      }
    } finally {
      setSavedBusyId(null);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    if (savedBusyId) return;

    setSavedBusyId(id);

    try {
      await deleteFavoriteComparison(id);
      setSavedItems(
        (current) => current?.filter((entry) => entry.id !== id) ?? null,
      );
      setSavedDetail((current) => (current?.id === id ? null : current));
      showToast("Сохранённое сравнение удалено");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        showToast("Войдите, чтобы удалять сохранённые сравнения", "error");
      } else {
        showToast("Не удалось удалить сохранённое сравнение.", "error");
      }
    } finally {
      setSavedBusyId(null);
    }
  };

  let content: React.ReactNode;

  if (authStatus === "idle") {
    content = <CompareSkeleton />;
  } else if (authStatus === "anonymous" || status === "unauthorized") {
    content = <CompareEmptyState variant="login" />;
  } else if (savedDetail) {
    content = (
      <CompareTable
        items={savedDetail.items}
        showDifferences={showDifferences}
        busyKeys={busyKeys}
        onRemove={() => undefined}
        readOnly
      />
    );
  } else if (!loaded && (status === "idle" || status === "loading")) {
    content = <CompareSkeleton />;
  } else if (!loaded && status === "error") {
    content = (
      <div className="mt-4 rounded-xl border border-error-border bg-error-subtle p-4">
        <ErrorView text={error ?? "Не удалось загрузить список сравнения"} />
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() => void refresh()}
        >
          Повторить
        </Button>
      </div>
    );
  } else if (items.length === 0) {
    content = <CompareEmptyState variant="empty" />;
  } else {
    content = (
      <CompareTable
        items={items}
        showDifferences={showDifferences}
        busyKeys={busyKeys}
        onRemove={handleRemove}
      />
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 text-base text-accent">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {savedDetail && (
            <>
              <button
                type="button"
                onClick={() => setSavedDetail(null)}
                className={cn(
                  actionButtonClass,
                  "cursor-pointer hover:underline",
                )}
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />К текущему
              </button>
              <span className="text-sm text-muted-text">
                Сохранённое сравнение от{" "}
                {formatRussianRelative(savedDetail.saved_at)}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {authStatus === "authenticated" && !savedDetail && (
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || items.length === 0}
              aria-busy={saving}
              className={cn(
                actionButtonClass,
                saving || items.length === 0
                  ? "cursor-not-allowed text-accent opacity-50"
                  : "cursor-pointer text-accent hover:underline",
              )}
            >
              <AddToSavedIcon className="h-4 w-4 shrink-0" />
              {saving ? "Сохранение…" : "Сохранить"}
            </button>
          )}
          {authStatus === "authenticated" && (
            <button
              type="button"
              aria-expanded={savedOpen}
              aria-controls="saved-comparisons"
              onClick={handleToggleSaved}
              className={cn(
                actionButtonClass,
                "cursor-pointer text-accent hover:underline",
              )}
            >
              <FavoriteOnIcon className="h-4 w-4 shrink-0" />
              Сохранённые
            </button>
          )}
          <button
            type="button"
            aria-pressed={showDifferences}
            disabled={!canShowDifferences}
            title={
              canShowDifferences
                ? "Подсветить различающиеся поля"
                : "Нужно минимум два приложения с данными"
            }
            onClick={() => setShowDifferences((value) => !value)}
            className={cn(
              actionButtonClass,
              canShowDifferences
                ? "cursor-pointer hover:underline"
                : "cursor-not-allowed opacity-50",
              showDifferences ? "text-error" : "text-accent",
            )}
          >
            <CompareIcon className="h-4 w-4 shrink-0" />
            Показать различия
          </button>
        </div>
      </div>

      {savedOpen && authStatus === "authenticated" && (
        <SavedComparisonsPanel
          items={savedItems}
          loading={savedLoading}
          error={savedError}
          busyId={savedBusyId}
          onOpen={(id) => void handleOpenSaved(id)}
          onDelete={(id) => void handleDeleteSaved(id)}
          onRetry={() => void loadSavedComparisons()}
        />
      )}

      <section
        aria-labelledby="compare-table-heading"
        className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="compare-table-heading"
            className="text-xl font-bold text-foreground"
          >
            Сравнение приложений
          </h2>
          <span className="text-sm text-muted-text">
            {savedDetail
              ? `Сохранено: ${savedDetail.items.length}`
              : `Выбрано: ${items.length}`}
          </span>
        </div>

        {content}
      </section>
    </div>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4l-6 6 6 6" />
    </svg>
  );
}

function CompareSkeleton() {
  return (
    <div
      role="status"
      aria-label="Загрузка сравнения"
      className="mt-4 overflow-hidden"
    >
      <span className="sr-only">Загрузка сравнения</span>
      <div className="flex gap-3">
        <div className="h-72 w-28 shrink-0 animate-pulse rounded-xl bg-surface-muted" />
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className={cn(
              "h-72 w-45 shrink-0 animate-pulse rounded-xl bg-surface-muted sm:w-55",
              index === 2 && "hidden sm:block",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function CompareEmptyState({ variant }: { variant: "login" | "empty" }) {
  const isLogin = variant === "login";

  return (
    <div className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-10 text-center">
      <CompareIcon aria-hidden="true" className="h-10 w-10 text-muted-text" />
      <p className="max-w-md text-base font-medium text-foreground">
        {isLogin
          ? "Войдите, чтобы сравнивать приложения"
          : "Пока нет приложений для сравнения"}
      </p>
      <Link
        href={isLogin ? "/login?next=%2Fcompare" : "/"}
        className={primaryLinkClass}
      >
        {isLogin ? "Войти" : "Найти приложение"}
      </Link>
    </div>
  );
}
