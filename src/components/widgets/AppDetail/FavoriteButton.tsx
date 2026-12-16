"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authFetch } from "@/lib/api/authFetch";
import type { FavoritesPage } from "@/lib/api/favorites";
import { ACTIVE_STORE } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { FavoriteOffIcon, FavoriteOnIcon } from "@/components/icons";
import { useAuthStore } from "@/stores/useAuthStore";
import { showToast } from "../ToastProvider/toast-manager";

type Props = { packageName: string };

export function FavoriteButton({ packageName }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const { status } = useAuthStore();
  const [isFavorite, setIsFavorite] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    authFetch("/api/favorites?limit=100")
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) return setIsFavorite(false);
        const data: FavoritesPage = await res.json();
        setIsFavorite(
          data.favorites.some((f) => f.app.package_name === packageName),
        );
      })
      .catch(() => {
        if (!cancelled) setIsFavorite(false);
      });
    return () => {
      cancelled = true;
    };
  }, [packageName]);

  const toggle = async () => {
    if (status !== "authenticated") {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      showToast("Авторизуйтесь для добавления в избранное", "info");
      return;
    }
    if (isFavorite == null || busy) return;
    setBusy(true);
    try {
      const method = isFavorite ? "DELETE" : "PUT";
      const res = await authFetch(
        `/api/favorites/${ACTIVE_STORE}/${packageName}`,
        { method },
      );
      if (res.ok) setIsFavorite(!isFavorite);
    } finally {
      setBusy(false);

      if (!isFavorite) {
        showToast("Приложение добавлено в избранное", "success");
      } else {
        showToast("Приложение удалено из избранного", "success");
      }
    }
  };

  return (
    <Button
      iconOnly
      className="flex items-center justify-center bg-transparent text-favorite hover:bg-transparent hover:text-favorite-hover"
      onClick={toggle}
      disabled={isFavorite == null || busy}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      {isFavorite ? (
        <FavoriteOnIcon className="w-6 h-6 block" />
      ) : (
        <FavoriteOffIcon className="w-6 h-6 block" />
      )}
    </Button>
  );
}
