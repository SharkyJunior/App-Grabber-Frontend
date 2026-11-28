"use client";

import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { cn, useWindowWidth } from "@/lib/utils";
import type { App } from "@/lib/api/apps";
import { StoreTabs } from "./StoreTabs";
import { StoreKind } from "./types";

const MAX_RATING = 5;

export type StoreColumn = {
  kind: StoreKind;
  label: string;
  app: App;
};

type Field = {
  key: keyof App;
  label: string;
  render: (app: App) => ReactNode;
  ignoreComparison?: boolean;
};

const FIELDS: Field[] = [
  { key: "name", label: "Название", render: (app) => app.name },
  { key: "developer", label: "Разработчик", render: (app) => app.developer },
  { key: "category", label: "Категория", render: (app) => app.category },
  { key: "age_rating", label: "Возраст", render: (app) => app.age_rating },
  {
    key: "rating",
    label: "Оценка",
    render: (app) => (
      <span className="inline-flex items-center gap-2">
        <StarIcon className="h-4 w-4 text-rating" />
        {app.rating.toString().replace(".", ",")} из {MAX_RATING}
      </span>
    ),
  },
  {
    key: "package_name",
    label: "Package name",
    render: (app) => <span className="font-mono">{app.package_name}</span>,
  },
  {
    key: "store_url",
    label: "Ссылка",
    render: (app) => (
      <a
        href={app.store_url}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-accent hover:underline"
      >
        {app.store_url}
      </a>
    ),
    ignoreComparison: true,
  },
  {
    key: "icon_url",
    label: "Иконка",
    render: (app) => (
      <span className="break-all font-mono text-sm text-muted-text">
        {app.icon_url}
      </span>
    ),
    ignoreComparison: true,
  },
];

export function StoreDataTable({
  columns,
  allStores,
  canAdd,
  onAdd,
  onChange,
  onRemove,
  className,
}: {
  columns: StoreColumn[];
  allStores: { kind: StoreKind; label: string }[];
  canAdd: boolean;
  onAdd: () => void;
  onChange: (index: number, kind: StoreKind) => void;
  onRemove: (index: number) => void;
  className?: string;
}) {
  const width = useWindowWidth();
  const [highlightDiffs, setHighlightDiffs] = useState<boolean>(false);
  if (columns.length === 0) return null;

  const isSingle = columns.length === 1;
  const showAdd = allStores.length > 1 && width >= 768;
  const tabs = allStores.map((s) => ({ value: s.kind, label: s.label }));

  const isDiscrepant = (field: Field) => {
    if (!highlightDiffs || isSingle || field.ignoreComparison) return;
    const values = columns.map((col) => String(col.app[field.key] ?? ""));
    return new Set(values).size > 1;
  };

  return (
    <section
      className={cn(
        "group relative rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8",
        className,
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 pb-4 sm:mb-6">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          {isSingle ? `Данные из ${columns[0].label}` : "Сравнение магазинов"}
        </h2>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {!isSingle && (
            <button
              type="button"
              onClick={() => setHighlightDiffs(!highlightDiffs)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors lg:min-h-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                highlightDiffs
                  ? "border-error-border bg-error-subtle text-error"
                  : "border-border text-muted-text hover:cursor-pointer hover:border-accent hover:text-foreground",
              )}
            >
              {/* Toggle Switch Graphic */}
              <div
                className={cn(
                  "relative h-4 w-7 rounded-full transition-colors",
                  highlightDiffs ? "bg-error" : "bg-border-strong",
                )}
              >
                <div
                  className={cn(
                    "absolute left-0.5 top-0.5 h-3 w-3 rounded-full bg-white transition-transform",
                    highlightDiffs && "translate-x-3",
                  )}
                />
              </div>
              Подсветка различий
            </button>
          )}

          {showAdd && (
            <button
              type="button"
              onClick={onAdd}
              disabled={!canAdd}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors lg:min-h-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                canAdd
                  ? "border-border text-foreground hover:cursor-pointer hover:border-accent hover:text-accent"
                  : "cursor-not-allowed border-border-subtle text-muted-text opacity-50",
              )}
            >
              <span className="text-base leading-none">+</span>
              Добавить колонку
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <div className="overflow-x-auto scrollbar-thin">
          <dl
            className="grid min-w-(--table-min-width) lg:min-w-0"
            style={
              {
                gridTemplateColumns: `minmax(8rem, max-content) repeat(${columns.length}, minmax(0, 1fr))`,
                "--table-min-width": `${7 + columns.length * 13}rem`,
              } as CSSProperties
            }
          >
            {/* header row (tabs per column) — only in comparison mode */}
            {!isSingle && (
              <>
                <div
                  aria-hidden="true"
                  className="sticky left-0 z-10 border-b border-border-subtle border-r border-r-border-subtle bg-card pb-2 lg:border-r-0"
                />
                {columns.map((column, index) => (
                  <div
                    key={column.kind}
                    className="relative min-w-0 border-b border-border-subtle"
                  >
                    <StoreTabs
                      stores={tabs}
                      active={column.kind}
                      onChange={(kind) => onChange(index, kind)}
                      size="compact"
                      className="border-b-0"
                    />
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      aria-label={`Убрать колонку ${column.label}`}
                      className="absolute -top-1 right-1 flex h-11 w-11 items-center justify-center rounded-full text-muted-text transition-colors hover:cursor-pointer hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:-top-1 lg:right-3 lg:h-6 lg:w-6"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </>
            )}

            {/* data rows */}
            {FIELDS.map((field) => {
              const showRed = isDiscrepant(field);

              return (
                <Fragment key={field.key}>
                  <dt
                    className={cn(
                      "sticky left-0 z-5 rounded-tl-2xl rounded-bl-2xl bg-card py-3 pr-4 text-base text-muted-text sm:py-4 sm:pr-8",
                      showRed && "bg-error-subtle text-error",
                    )}
                  >
                    <p className="px-4">{field.label}</p>
                  </dt>
                  {columns.map((column, index) => (
                    <dd
                      key={column.kind}
                      className={cn(
                        "relative min-w-0 wrap-break-word py-3 pr-3 sm:py-4 sm:pr-0",
                        index === columns.length - 1 &&
                          "rounded-tr-2xl rounded-br-2xl",
                        showRed && "bg-error-subtle text-error",
                      )}
                    >
                      {field.render(column.app)}
                    </dd>
                  ))}
                </Fragment>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9 4.8 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
    </svg>
  );
}
