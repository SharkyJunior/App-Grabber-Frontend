"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch } from "@/lib/api/authFetch";
import type { Favorite, FavoritesPage } from "@/lib/api/favorites";
import { ACTIVE_STORE } from "@/lib/constants";
import { useAuthStore } from "@/stores/useAuthStore";
import { Spinner } from "@/components/ui/Spinner";
import { Error as ErrorView } from "@/components/ui/Error";
import { ResultCard } from "@/components/widgets/ResultsWidget";

export default function FavoritesPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState<Favorite[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    authFetch("/api/favorites?limit=100")
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) throw new Error(`favorites: ${res.status}`);
        const data: FavoritesPage = await res.json();
        setItems(data.favorites);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [user, router]);

  const handleRemove = async (packageName: string) => {
    const res = await authFetch(
      `/api/favorites/${ACTIVE_STORE}/${packageName}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      setItems(
        (prev) =>
          prev?.filter((f) => f.app.package_name !== packageName) ?? null,
      );
    }
  };

  if (error)
    return (
      <div className="py-8">
        <ErrorView text={error} />
      </div>
    );
  if (!items)
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );

  return (
    <div className="flex w-full flex-col items-stretch justify-start gap-4">
      <h2 className="text-2xl font-semibold">Избранное</h2>
      {!items.length && (
        <p className="py-6 text-center text-muted-text sm:text-left">Пока пусто.</p>
      )}
      {items.map((f) => (
        <ResultCard
          className="w-full"
          key={f.store_app_id}
          variant="favorite"
          app={f.app}
          onRemoveFromFavs={handleRemove}
        />
      ))}
    </div>
  );
}
