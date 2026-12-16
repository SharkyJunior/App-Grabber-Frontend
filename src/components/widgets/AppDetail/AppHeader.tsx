"use client";

import React from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { FavoriteButton } from "./FavoriteButton";
import { Tooltip } from "@/components/ui/Tooltip";

const copyPopupStyles = `
  @keyframes copyPopupAppear {
    0% {
      opacity: 0;
      transform: translateY(-50px) scale(0.95);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes copyPopupDisappear {
    0% {
      transform: translateX(0) scale(1);
    }
    100% {
      transform: translateX(100vw) scale(1.05);
    }
  }

  .copy-popup-enter {
    animation: copyPopupAppear 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }

  .copy-popup-exit {
    animation: copyPopupDisappear 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }

  .copy-dot-pulse {
    animation: dotBounce 1.2s ease-out infinite;
  }

  @keyframes dotBounce {
    0%, 100% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.4);
      opacity: 0.5;
    }
  }
`;

function useCopyAnimationStyles() {
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = copyPopupStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);
}

type AppHeaderProps = {
  name: string;
  developer: string;
  package_name: string;
  letter: string;
  iconUrl?: string | null;
  availableStores?: string[];
  notFoundStores?: string[];
  onSave?: () => void;
  className?: string;
};

export function AppHeader({
  name,
  developer,
  package_name,
  letter,
  iconUrl = null,
  availableStores = [],
  notFoundStores = [],
  className,
}: AppHeaderProps) {
  useCopyAnimationStyles();

  return (
    <section
      className={cn(
        "flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-6",
        className,
      )}
    >
      {iconUrl ? (
        <Image
          className="h-20 w-20 shrink-0 rounded-2xl shadow-lg sm:h-28 sm:w-28"
          src={iconUrl}
          height="112"
          width="112"
          alt="app icon"
        ></Image>
      ) : (
        <div
          aria-hidden="true"
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-accent-subtle text-4xl font-bold text-accent sm:h-28 sm:w-28 sm:text-5xl"
        >
          {letter}
        </div>
      )}

      <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="min-w-0 wrap-break-word text-2xl font-bold leading-tight text-foreground sm:text-3xl">
              {name}
            </h1>
            <FavoriteButton packageName={package_name} />
          </div>
          <p className="wrap-break-word text-base text-muted-text sm:text-lg">
            {developer}
          </p>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="max-w-full break-all rounded-lg bg-surface-muted px-3 py-1 font-mono text-sm text-foreground sm:text-base">
            {package_name}
          </span>
          <CopyButton value={package_name} />
          {availableStores.map((store) => {
            return (
              <span
                key={store}
                className="inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full border border-success px-3 py-1 text-sm font-medium text-success"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-success" />
                {store}
              </span>
            );
          })}
          {notFoundStores.map((store) => {
            return (
              <Tooltip key={store} content="Не найдено в этом магазине">
                <span className="inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-3 py-1 text-sm font-medium text-muted-text">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-muted-text" />
                  {store}
                </span>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CopyButton({
  value,
  copiedPopupRef,
}: {
  value: string;
  copiedPopupRef?: React.RefObject<HTMLElement | null>;
}) {
  const [isCopied, setIsCopied] = React.useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = React.useCallback(() => {
    const popup = copiedPopupRef?.current;
    if (popup) {
      popup.classList.add("copy-popup-enter");
      void popup.offsetWidth;
      popup.classList.remove("copy-popup-enter");
      popup.classList.add("copy-popup-exit");
    }

    navigator.clipboard.writeText(value).then(() => {
      setIsCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        if (popup) {
          popup.classList.remove("copy-popup-exit");
        }
        setIsCopied(false);
      }, 2000);
    });
  }, [value, copiedPopupRef]);

  return (
    <>
      <button
        type="button"
        aria-label="Скопировать"
        onClick={handleCopy}
        className="inline-flex h-11 w-11 items-center justify-center rounded p-1 text-muted-text transition hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:h-8 lg:w-8"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={cn(
            "h-5 w-5 transition-colors",
            isCopied && "text-success",
          )}
        >
          <rect x="6" y="6" width="10" height="10" rx="1.5" />
          <path d="M4 14V5a1 1 0 011-1h9" />
        </svg>
      </button>

      {isCopied && (
        <div className="pointer-events-none fixed inset-x-0 top-[calc(2rem+env(safe-area-inset-top))] z-50 flex justify-center px-4">
          <div
            role="status"
            aria-live="polite"
            className="flex max-w-full items-center gap-2 whitespace-nowrap rounded-full bg-card px-4 py-2.5 text-foreground shadow-lg ring-1 ring-border copy-popup-enter"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center copy-dot-pulse">
              <span className="absolute h-2.5 w-2.5 rounded-full bg-success" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-success" />
            </span>
            <span className="text-sm font-medium">Скопировано в буфер обмена</span>
          </div>
        </div>
      )}
    </>
  );
}
