"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/stores/useAuthStore";

// Проверяет cookie-сессию при загрузке и показывает диалог при 401.
export function SessionManager() {
  const router = useRouter();
  const pathname = usePathname();

  const restore = useAuthStore((s) => s.restore);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const dismiss = useAuthStore((s) => s.dismissSessionExpired);

  useEffect(() => {
    void restore();
  }, [restore]);

  useEffect(() => {
    if (!sessionExpired) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sessionExpired, dismiss]);

  if (!sessionExpired) return null;

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-overlay px-4 py-6">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-expired-title"
        aria-describedby="session-expired-text"
        className="flex max-h-[calc(100dvh-3rem)] w-full max-w-sm flex-col gap-4 overflow-y-auto rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <h2
          id="session-expired-title"
          className="text-foreground text-xl font-semibold"
        >
          Сессия истекла
        </h2>
        <p id="session-expired-text" className="text-muted-text">
          Войдите снова, чтобы продолжить.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={dismiss}
            className="w-full sm:w-auto"
          >
            Закрыть
          </Button>
          <Button
            autoFocus
            onClick={() => {
              dismiss();
              router.push(`/login?next=${encodeURIComponent(pathname)}`);
            }}
            className="w-full sm:w-auto"
          >
            Войти снова
          </Button>
        </div>
      </div>
    </div>
  );
}
