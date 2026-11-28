"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { CompareIcon } from "@/components/icons";
import { addComparisonItem } from "@/lib/api/compare";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCompareStore } from "@/stores/useCompareStore";
import { showToast } from "../ToastProvider/toast-manager";
import { StoreKind } from "@/lib/api/apps";

export type CompareStoreOption = {
  store: StoreKind;
  label: string;
};

type Props = {
  packageName: string;
  stores: CompareStoreOption[];
  className?: string;
};

export function CompareSelectButton({ packageName, stores, className }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const authStatus = useAuthStore((s) => s.status);
  const compareItems = useCompareStore((s) => s.items);
  const loaded = useCompareStore((s) => s.loaded);
  const refresh = useCompareStore((s) => s.refresh);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [adding, setAdding] = useState(false);

  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const isAdded = (store: StoreKind) =>
    compareItems.some(
      (item) => item.store === store && item.package_name === packageName,
    );

  const enabledIndexes = stores.reduce<number[]>((indexes, option, index) => {
    if (!isAdded(option.store)) indexes.push(index);
    return indexes;
  }, []);
  const firstEnabled = enabledIndexes[0] ?? -1;

  useEffect(() => {
    if (!open || activeIndex < 0) return;

    const frame = requestAnimationFrame(() => {
      itemRefs.current[activeIndex]?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleOpen = () => {
    if (open) {
      setOpen(false);
      return;
    }

    if (authStatus === "idle") return;

    if (authStatus !== "authenticated") {
      showToast("Войдите, чтобы сравнивать", "info");
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    setActiveIndex(firstEnabled);
    setOpen(true);
    if (!loaded) void refresh();
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!open) toggleOpen();
  };

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (enabledIndexes.length === 0) return;

    const currentPosition = enabledIndexes.indexOf(activeIndex);
    let nextPosition: number;

    switch (event.key) {
      case "ArrowDown":
        nextPosition =
          currentPosition < 0
            ? 0
            : (currentPosition + 1) % enabledIndexes.length;
        break;
      case "ArrowUp":
        nextPosition =
          currentPosition <= 0
            ? enabledIndexes.length - 1
            : currentPosition - 1;
        break;
      case "Home":
        nextPosition = 0;
        break;
      case "End":
        nextPosition = enabledIndexes.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextIndex = enabledIndexes[nextPosition];
    setActiveIndex(nextIndex);
    itemRefs.current[nextIndex]?.focus();
  };

  const handleSelect = async (store: StoreKind) => {
    if (adding || isAdded(store)) return;

    setOpen(false);
    triggerRef.current?.focus();
    setAdding(true);

    try {
      await addComparisonItem({ store, package_name: packageName });
      showToast("Добавлено в сравнение", "success");
      await refresh();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        showToast("Войдите, чтобы сравнивать", "error");
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
      } else if (e instanceof ApiError && e.status === 400) {
        showToast(e.message, "error");
      } else {
        showToast(
          "Не удалось добавить в сравнение. Попробуйте позже.",
          "error",
        );
      }
    } finally {
      setAdding(false);
    }
  };

  if (stores.length === 0) return null;

  return (
    <div className={cn("relative flex items-center", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-busy={adding}
        disabled={authStatus === "idle"}
        onClick={toggleOpen}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "inline-flex min-h-11 shrink-0 items-center gap-1 rounded-sm text-sm text-accent transition-colors cursor-pointer",
          "hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "lg:min-h-0",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <CompareIcon className="h-4 w-4 shrink-0" />
        Сравнить
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Добавить магазин в сравнение"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-full z-50 mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-1 shadow-lg"
        >
          {stores.map((option, index) => {
            const added = isAdded(option.store);

            return (
              <button
                key={option.store}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitem"
                disabled={added}
                tabIndex={activeIndex === index ? 0 : -1}
                aria-label={
                  added
                    ? `${option.label} — уже в сравнении`
                    : `Добавить ${option.label} в сравнение`
                }
                onClick={() => void handleSelect(option.store)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  added
                    ? "cursor-not-allowed text-muted-text"
                    : "text-foreground hover:bg-surface-hover",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex h-4 w-4 shrink-0 items-center justify-center"
                >
                  {added ? (
                    <CheckIcon className="h-4 w-4 text-success" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-text" />
                  )}
                </span>
                <span className="min-w-0 flex-1">{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 8.5l3.2 3.2L13 5" />
    </svg>
  );
}
