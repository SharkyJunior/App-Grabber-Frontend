"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authFetch } from "@/lib/api/authFetch";
import type { HistoryPage, View } from "@/lib/api/history";
import { useAuthStore } from "@/stores/useAuthStore";
import { Spinner } from "@/components/ui/Spinner";
import { Error as ErrorView } from "@/components/ui/Error";
import Image from "next/image";
import { formatRussianRelative } from "@/lib/utils";

type GroupedView = View & { count: number };

function groupConsecutive(history: View[]): GroupedView[] {
  const result: GroupedView[] = [];
  for (const v of history) {
    const last = result[result.length - 1];
    if (last && last.app.package_name === v.app.package_name) {
      last.count += 1; // extend the running run
    } else {
      result.push({ ...v, count: 1 }); // start a new run
    }
  }
  return result;
}

export default function HistoryPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState<GroupedView[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    authFetch("/api/history?limit=100")
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) throw new Error(`history: ${res.status}`);
        const data: HistoryPage = await res.json();
        setItems(groupConsecutive(data.history));
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [user, router]);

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
    <div className="flex w-full flex-col items-stretch justify-start gap-2">
      <h2 className="mb-4 text-2xl font-semibold">История просмотров</h2>
      {!items.length && (
        <p className="py-6 text-center text-muted-text sm:text-left">
          Пока нет просмотров.
        </p>
      )}
      {items.map((v) => (
        <Link
          key={v.id}
          href={`/apps/${v.app.package_name}`}
          className="flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src={v.app.icon_url}
              alt=""
              width="96"
              height="96"
              className="h-8 w-8 shrink-0 rounded"
            />
            <span className="truncate font-medium">{v.app.name}</span>
            {v.count > 1 && (
              <span className="shrink-0 text-sm text-muted-text">
                ×{v.count}
              </span>
            )}
          </div>
          <span className="shrink-0 text-xs text-muted-text sm:text-sm">
            {formatRussianRelative(v.viewed_at)}
          </span>
        </Link>
      ))}
    </div>
  );
}
