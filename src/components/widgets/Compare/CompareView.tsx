"use client";

import { useState, type CSSProperties } from "react";
import type { App } from "@/lib/api/apps";
import { cn } from "@/lib/utils";

const MAX_COMPARE = 3;

// Скелет страницы: данные демонстрационные, выбор пока локальный.
// Добавление/удаление приложений будет подключено к API отдельным шагом.
const DEMO_APPS: App[] = [
  {
    package_name: "com.uchi.app",
    store_url: "https://play.google.com/store/apps/details?id=com.uchi.app",
    name: "Учи.ру",
    developer: 'ООО "Учи.ру"',
    icon_url: "",
    category: "Образование",
    rating: 4.2,
    age_rating: "0+",
  },
  {
    package_name: "com.duolingo",
    store_url: "https://play.google.com/store/apps/details?id=com.duolingo",
    name: "Duolingo",
    developer: "Duolingo",
    icon_url: "",
    category: "Образование",
    rating: 4.7,
    age_rating: "3+",
  },
  {
    package_name: "ru.kinopoisk",
    store_url: "https://play.google.com/store/apps/details?id=ru.kinopoisk",
    name: "Кинопоиск",
    developer: "Кинопоиск",
    icon_url: "",
    category: "Развлечения",
    rating: 4.4,
    age_rating: "18+",
  },
  {
    package_name: "com.wildberries.ru",
    store_url:
      "https://play.google.com/store/apps/details?id=com.wildberries.ru",
    name: "Wildberries",
    developer: "Wildberries",
    icon_url: "",
    category: "Покупки",
    rating: 4.8,
    age_rating: "12+",
  },
];

const FIELDS: {
  key: keyof App;
  label: string;
  render: (app: App) => React.ReactNode;
}[] = [
  { key: "name", label: "Название", render: (app) => app.name },
  { key: "developer", label: "Разработчик", render: (app) => app.developer },
  { key: "category", label: "Категория", render: (app) => app.category },
  { key: "age_rating", label: "Возраст", render: (app) => app.age_rating },
  {
    key: "rating",
    label: "Оценка",
    render: (app) => (
      <span className="inline-flex items-center gap-2">
        <StarIcon className="h-4 w-4 shrink-0 text-rating" />
        {app.rating.toString().replace(".", ",")}
      </span>
    ),
  },
  {
    key: "package_name",
    label: "Package name",
    render: (app) => (
      <span className="break-all font-mono text-sm">{app.package_name}</span>
    ),
  },
  {
    key: "store_url",
    label: "Ссылка",
    render: (app) => (
      <a
        href={app.store_url}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        {app.store_url}
      </a>
    ),
  },
];

export function CompareView() {
  const [selected, setSelected] = useState<string[]>([
    DEMO_APPS[0].package_name,
    DEMO_APPS[1].package_name,
  ]);

  const columns = DEMO_APPS.filter((app) =>
    selected.includes(app.package_name),
  );

  const toggle = (packageName: string) => {
    setSelected((prev) => {
      if (prev.includes(packageName)) {
        return prev.filter((item) => item !== packageName);
      }
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, packageName];
    });
  };

  return (
    <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
      <section
        aria-labelledby="compare-select-heading"
        className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:sticky lg:top-24"
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="compare-select-heading"
            className="text-xl font-bold text-foreground"
          >
            Приложения
          </h2>
          <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted-text">
            {selected.length}/{MAX_COMPARE}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-text">
          Отметьте до трёх приложений для сравнения.
        </p>

        <fieldset className="mt-4 min-w-0">
          <legend className="sr-only">Выберите приложения для сравнения</legend>
          <ul className="flex flex-col gap-1 sm:grid sm:grid-cols-2 lg:grid-cols-1">
            {DEMO_APPS.map((app) => {
              const checked = selected.includes(app.package_name);
              const disabled = !checked && selected.length >= MAX_COMPARE;

              return (
                <li key={app.package_name}>
                  <label
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border p-2 transition-colors",
                      "focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-card",
                      checked
                        ? "border-accent bg-accent-subtle"
                        : "border-transparent hover:bg-surface-hover",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle(app.package_name)}
                      className="h-5 w-5 shrink-0 accent-accent"
                      aria-label={`Сравнивать ${app.name}`}
                    />
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-sm font-bold text-accent"
                    >
                      {app.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {app.name}
                      </span>
                      <span className="block truncate font-mono text-xs text-muted-text">
                        {app.package_name}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <p className="mt-4 rounded-xl bg-surface-muted p-3 text-xs leading-relaxed text-muted-text">
          Скелет страницы: выбор хранится локально. Добавление и удаление
          приложений через API — следующий шаг.
        </p>
      </section>

      <section
        aria-labelledby="compare-table-heading"
        className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2
            id="compare-table-heading"
            className="text-xl font-bold text-foreground"
          >
            Сравнение приложений
          </h2>
          <span className="text-sm text-muted-text">
            Выбрано: {columns.length}
          </span>
        </div>

        {columns.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-muted-text">
            Выберите хотя бы одно приложение, чтобы увидеть сравнение.
          </p>
        ) : (
          <div className="relative mt-4">
            <div className="overflow-x-auto scrollbar-thin">
              <table
                className="w-full min-w-(--compare-min-width) border-separate border-spacing-0 text-left lg:min-w-full"
                style={
                  {
                    "--compare-min-width": `${9 + columns.length * 14}rem`,
                  } as CSSProperties
                }
              >
                <caption className="sr-only">
                  Сравнение выбранных приложений
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="sticky left-0 z-10 w-36 min-w-36 border-b border-r border-border bg-card p-2.5 text-left align-bottom text-xs font-semibold uppercase tracking-wide text-muted-text sm:p-3"
                    >
                      Поле
                    </th>
                    {columns.map((app) => (
                      <th
                        key={app.package_name}
                        scope="col"
                        className="min-w-56 border-b border-border p-2.5 align-top text-left font-semibold text-foreground sm:p-3"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-subtle text-sm font-bold text-accent"
                          >
                            {app.name.charAt(0)}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm">
                              {app.name}
                            </span>
                            <span className="block truncate font-mono text-xs font-normal text-muted-text">
                              {app.package_name}
                            </span>
                          </span>
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {FIELDS.map((field) => (
                    <tr key={field.key}>
                      <th
                        scope="row"
                        className="sticky left-0 z-10 border-b border-r border-border bg-card p-2.5 text-left align-top text-sm font-normal text-muted-text sm:p-3"
                      >
                        {field.label}
                      </th>
                      {columns.map((app) => (
                        <td
                          key={app.package_name}
                          className="min-w-56 border-b border-border p-2.5 align-top text-sm text-foreground sm:p-3"
                        >
                          {field.render(app)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {columns.length > 1 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-foreground/15 via-foreground/5 to-transparent lg:hidden"
              />
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9 4.8 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
    </svg>
  );
}
