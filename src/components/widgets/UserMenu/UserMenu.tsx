"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePathname } from "next/navigation";
import { LoginIcon, UserIcon } from "@/components/icons";

const mobileLinkClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function UserMenu() {
  const pathname = usePathname();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  // Пока не проверили сессию, держим место, чтобы шапка не прыгала.
  if (status === "idle") {
    return <div className="h-11 w-11 md:h-9 md:w-40" aria-hidden />;
  }

  if (status === "authenticated" && user) {
    return (
      <>
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/profile"
            className="text-foreground font-medium hover:text-accent transition-colors"
          >
            {user.nickname}
          </Link>
          <Button variant="secondary" onClick={logout}>
            Выйти
          </Button>
        </div>
        <Link
          href="/profile"
          aria-label="Профиль"
          className={`${mobileLinkClass} md:hidden`}
        >
          <UserIcon className="h-5 w-5" />
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="hidden items-center gap-2 md:flex">
        <Button variant="secondary">
          <Link href={`/login?next=${encodeURIComponent(pathname)}`}>Войти</Link>
        </Button>
        <Button variant="primary">
          <Link href={`/register?next=${encodeURIComponent(pathname)}`}>
            Регистрация
          </Link>
        </Button>
      </div>
      <Link
        href={`/login?next=${encodeURIComponent(pathname)}`}
        aria-label="Войти"
        className={`${mobileLinkClass} md:hidden`}
      >
        <LoginIcon className="h-5 w-5" />
      </Link>
    </>
  );
}
