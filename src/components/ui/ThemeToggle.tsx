"use client";

import {
  ComponentType,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "@/lib/utils";
import {
  AutoThemeIcon,
  DarkThemeIcon,
  LightThemeIcon,
} from "../icons";

type Theme = "light" | "dark" | "system";
const STORAGE_KEY = "theme";
const THEME_EVENT = "themechange";

const OPTIONS: { value: Theme; Icon: ComponentType<{ className?: string }> }[] =
  [
    { value: "light", Icon: LightThemeIcon },
    { value: "dark", Icon: DarkThemeIcon },
    { value: "system", Icon: AutoThemeIcon },
  ];

const LABELS: Record<Theme, string> = {
  light: "Светлая тема",
  dark: "Тёмная тема",
  system: "Системная тема",
};

function subscribe(callback: () => void) {
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  mql.addEventListener("change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
    mql.removeEventListener("change", callback);
  };
}

function getTheme(): Theme {
  return (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "system";
}

function getSystemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribe,
    getTheme,
    () => "system" as Theme,
  );
  const systemDark = useSyncExternalStore(
    subscribe,
    getSystemDark,
    () => false,
  );

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isDark = theme === "dark" || (theme === "system" && systemDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, [theme, systemDark]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const update = (next: Theme) => {
    localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event(THEME_EVENT));
    setOpen(false);
  };

  const current = OPTIONS.find((option) => option.value === theme);

  return (
    <div className="ml-auto flex items-center">
      {/* Планшет и десктоп: прежний переключатель из трёх кнопок */}
      <div
        role="radiogroup"
        aria-label="Тема оформления"
        className="hidden items-center gap-1 rounded-xl border border-border bg-surface p-1 sm:flex"
      >
        {OPTIONS.map(({ value, Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={theme === value}
            aria-label={LABELS[value]}
            onClick={() => update(value)}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors",
              "min-h-11 min-w-11 lg:min-h-0 lg:min-w-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              theme === value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-text hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
          </button>
        ))}
      </div>

      {/* Мобильный компактный вариант: кнопка со списком тем */}
      <div ref={menuRef} className="relative sm:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="true"
          aria-label={`${LABELS[theme]} — сменить тему`}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {current && <current.Icon className="size-5" />}
        </button>

        {open && (
          <div
            role="menu"
            aria-label="Тема оформления"
            className="absolute right-0 top-full z-50 mt-2 w-44 rounded-xl border border-border bg-card p-1 shadow-lg"
          >
            {OPTIONS.map(({ value, Icon }) => (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={theme === value}
                onClick={() => update(value)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  theme === value
                    ? "bg-accent-subtle text-accent"
                    : "text-foreground hover:bg-surface-hover",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {LABELS[value]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
