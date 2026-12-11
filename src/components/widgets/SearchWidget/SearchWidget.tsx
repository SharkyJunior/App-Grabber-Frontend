"use client";

import { cn, isLink, isValidPackageName } from "@/lib/utils";
import { SEARCH_STORES } from "@/lib/search-stores";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TagSelect } from "@/components/ui/TagSelect";
import { SearchWidgetProps } from "./types";
import { useSearchStore } from "@/stores/useSearchStore";
import { Spinner } from "@/components/ui/Spinner";

export default function SearchWidget({
  placeholder = "Package name, название приложения или ссылка на карточку",
  className,
}: SearchWidgetProps) {
  const {
    query,
    selectedStores,
    toggleStore,
    setQuery,
    appendToHistory,
    runSearch,
    isSearching,
  } = useSearchStore();
  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    if (!isLink(q) || isValidPackageName(q)) appendToHistory(q);
    runSearch(q, selectedStores);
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
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 text-base"
        />
        {isSearching ? (
          <Spinner className="self-center" />
        ) : (
          <Button
            type="submit"
            className="w-full shrink-0 sm:w-auto"
          >
            Поиск
          </Button>
        )}
      </form>

      <div className="flex flex-row flex-wrap items-center gap-x-4 gap-y-2">
        <p className="shrink-0 text-sm text-muted-text">Искать в:</p>
        <TagSelect
          options={SEARCH_STORES}
          selected={selectedStores}
          onChange={toggleStore}
        />
      </div>
    </section>
  );
}
