"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CompareIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Error as ErrorView } from "@/components/ui/Error";
import type { CompareItem } from "@/lib/api/compare";
import { removeComparisonItem } from "@/lib/api/compare";
import { ApiError } from "@/lib/api/client";
import {
  compareItemKey,
  getComparableItems,
} from "@/lib/compare-utils";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCompareStore } from "@/stores/useCompareStore";
import { showToast } from "@/components/widgets/ToastProvider/toast-manager";
import { CompareTable } from "./CompareTable";

const primaryLinkClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card";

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

  useEffect(() => {
    if (authStatus === "authenticated") void refresh();
  }, [authStatus, refresh]);

  const comparableCount = getComparableItems(items).length;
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

  let content: React.ReactNode;

  if (authStatus === "idle") {
    content = <CompareSkeleton />;
  } else if (authStatus === "anonymous" || status === "unauthorized") {
    content = <CompareEmptyState variant="login" />;
  } else if (!loaded && (status === "idle" || status === "loading")) {
    content = <CompareSkeleton />;
  } else if (!loaded && status === "error") {
    content = (
      <div className="mt-4 rounded-xl border border-error-border bg-error-subtle p-4">
        <ErrorView
          text={error ?? "Не удалось загрузить список сравнения"}
        />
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
    <section
      aria-labelledby="compare-table-heading"
      className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="compare-table-heading"
            className="text-xl font-bold text-foreground"
          >
            Сравнение приложений
          </h2>
          <span className="text-sm text-muted-text">
            Выбрано: {items.length}
          </span>
        </div>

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
            "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            showDifferences
              ? "border-error-border bg-error-subtle text-error"
              : "border-border text-muted-text hover:border-accent hover:text-foreground",
            !canShowDifferences && "cursor-not-allowed opacity-50",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "relative h-4 w-7 shrink-0 rounded-full transition-colors",
              showDifferences ? "bg-error" : "bg-border-strong",
            )}
          >
            <span
              className={cn(
                "absolute left-0.5 top-0.5 h-3 w-3 rounded-full bg-card transition-transform",
                showDifferences && "translate-x-3",
              )}
            />
          </span>
          Показать различия
        </button>
      </div>

      {content}
    </section>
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
              "h-72 w-[180px] shrink-0 animate-pulse rounded-xl bg-surface-muted sm:w-[220px]",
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
      <CompareIcon
        aria-hidden="true"
        className="h-10 w-10 text-muted-text"
      />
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
