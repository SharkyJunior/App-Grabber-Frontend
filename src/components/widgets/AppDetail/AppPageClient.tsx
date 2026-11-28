"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/api/authFetch";
import type { App } from "@/lib/api/apps";
import { Spinner } from "@/components/ui/Spinner";
import { Error as ErrorView } from "@/components/ui/Error";
import { AppHeader } from "./AppHeader";
import { AppDetailView } from "./AppDetailView";
import { useRouter } from "next/navigation";
import { StoreKind } from "./types";
import { CodeIcon, CompareIcon } from "@/components/icons";
import { showToast } from "../ToastProvider/toast-manager";

type Props = {
  packageName: string;
};

type AppFromStore = {
  store: StoreKind;
  data: App;
};

type Result = {
  packageName: string;
  apps: AppFromStore[];
  notFoundStores: StoreKind[];
  notFound: boolean;
  error: string | null;
};

const STORE_LABELS: Record<StoreKind, string> = {
  google_play: "Google Play",
  rustore: "RuStore",
};

export function AppPageClient({ packageName }: Props) {
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(null);

  const isCurrent = result?.packageName === packageName;
  const loading = !isCurrent;
  const apps = isCurrent ? result!.apps : [];
  const notFoundStores = isCurrent ? result!.notFoundStores : [];
  const notFound = isCurrent ? result!.notFound : false;
  const error = isCurrent ? result!.error : null;

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const stores: readonly StoreKind[] = ["google_play", "rustore"];

    async function load() {
      const results = await Promise.allSettled(
        stores.map(async (store) => {
          const res = await authFetch(
            `/api/apps/${store}/${encodeURIComponent(packageName)}`,
            { cache: "no-store", signal: controller.signal },
          );
          if (res.status === 404 || res.status === 500) {
            return { store, data: null };
          }
          if (!res.ok) throw new Error(`apps: ${res.status}`);
          const data = (await res.json()) as App;
          return { store, data };
        }),
      );

      if (cancelled) return;
      const found: AppFromStore[] = [];
      const missing: StoreKind[] = [];
      const failures: PromiseRejectedResult[] = [];

      // Iterate through results to build the arrays
      results.forEach((r) => {
        if (r.status === "rejected") {
          failures.push(r);
        } else if (r.value.data === null) {
          missing.push(r.value.store);
        } else {
          found.push({ store: r.value.store, data: r.value.data });
        }
      });

      // If there are network failures, show the error
      if (failures.length > 0) {
        const reason = failures[0].reason;
        setResult({
          packageName,
          apps: [],
          notFoundStores: [],
          notFound: false,
          error:
            reason instanceof Error && reason.message
              ? reason.message
              : "request failed",
        });
        return;
      }

      // If NO stores have the app, mark as completely not found
      if (found.length === 0) {
        setResult({
          packageName,
          apps: [],
          notFoundStores: missing,
          notFound: true,
          error: null,
        });
        return;
      }

      // Success: we found it in at least one store
      setResult({
        packageName,
        apps: found,
        notFoundStores: missing,
        notFound: false,
        error: null,
      });
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [packageName]);

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-6xl justify-center px-4 py-8 sm:px-8 lg:px-16">
        <Spinner />
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:px-16">
        <p className="text-muted-text">Приложение не найдено.</p>
      </main>
    );
  }

  if (error !== null) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:px-16">
        <ErrorView text={error} />
      </main>
    );
  }

  // Safe: we passed loading, notFound, and error guards, which means
  // setResult was called with the success branch → apps.length > 0.
  const primary = apps[0];

  const handleExportJson = () => {
    const jsonString = JSON.stringify(apps, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${primary.data.package_name}_data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const handleAddToCompare = () => {
    showToast("Приложение добавлено в сравнение", "info");
  };

  const availableStores = apps.map((app) => STORE_LABELS[app.store]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 lg:px-16 lg:py-8">
      <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 text-base text-accent">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex min-h-11 items-center gap-1 rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" />
          Назад
        </button>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <button
            type="button"
            onClick={handleAddToCompare}
            className="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0"
          >
            <CompareIcon className="h-4 w-4 shrink-0" />
            Сравнить
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0"
          >
            <CodeIcon className="h-4 w-4 shrink-0" />
            Экспорт JSON
          </button>
        </div>
      </div>

      <AppHeader
        name={primary.data.name}
        developer={primary.data.developer}
        package_name={primary.data.package_name}
        letter={primary.data.name.charAt(0).toUpperCase()}
        iconUrl={primary.data.icon_url}
        availableStores={availableStores}
        notFoundStores={notFoundStores.map((s) => STORE_LABELS[s])}
      />

      <div className="mt-8">
        <AppDetailView
          stores={apps.map((app) => ({
            kind: app.store,
            label: STORE_LABELS[app.store],
            app: app.data,
          }))}
        />
      </div>
    </main>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <path d="M12 4l-6 6 6 6" />
    </svg>
  );
}
