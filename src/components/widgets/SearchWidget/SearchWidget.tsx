"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn, isLink, isValidPackageName } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TagSelect } from "@/components/ui/TagSelect";
import { SearchWidgetProps } from "./types";
import { Error } from "@/components/ui/Error";
import { useSearchStore } from "@/stores/useSearchStore";
import { Spinner } from "@/components/ui/Spinner";

export default function SearchWidget({
  placeholder = "com.example.app, название приложения или ссылка на Google Play / RuStore",
  className,
}: SearchWidgetProps) {
  const router = useRouter();
  const {
    query,
    selectedStores,
    toggleStore,
    setQuery,
    appendToHistory,
    runSearch,
    isSearching,
  } = useSearchStore();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isPackage = isValidPackageName(query.trim());
  const busy = isPending || isSearching;

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    setError(null);

    if (q.includes("appgallery.huawei.com")) {
      const res = await fetch(`/api/apps/${encodeURIComponent(q)}`);
      if (res.status === 404) {
        setError(`Приложение ${q} не найдено`);
        return;
      }
      if (!res.ok) {
        setError("Не удалось загрузить приложение");
        return;
      }
      startTransition(() => router.push(`/apps/${encodeURIComponent(q)}`));
      return;
    }

    if (!isLink(q)) appendToHistory(q);

    if (isPackage) {
      const res = await fetch(`/api/apps/${encodeURIComponent(q)}`);
      if (res.status === 404) {
        setError(`Приложение ${q} не найдено`);
        return;
      }
      if (!res.ok) {
        setError("Не удалось загрузить приложение");
        return;
      }
      startTransition(() => router.push(`/apps/${encodeURIComponent(q)}`));
      return;
    }

    runSearch(q, selectedStores);
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    if (error) setError(null);
    //if (results) setResults(null);
  }

  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6",
        className,
      )}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 text-base"
        />
        {busy ? (
          <Spinner className="self-center" />
        ) : (
          <Button
            type="submit"
            disabled={isPending}
            className="w-full shrink-0 sm:w-auto"
          >
            Поиск
          </Button>
        )}
      </form>

      {error !== null && <Error text={error} />}

      <div className="flex flex-row flex-wrap items-center gap-x-4 gap-y-2">
        <p className="shrink-0 text-sm text-muted-text">Искать в:</p>
        {/* Add "apkpure" when backend is done */}
        <TagSelect
          options={["google_play", "rustore"]}
          selected={selectedStores}
          onChange={toggleStore}
        />
      </div>
    </section>
  );
}
