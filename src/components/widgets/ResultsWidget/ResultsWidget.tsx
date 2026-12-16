"use client";

import { cn } from "@/lib/utils";
import { useSearchStore } from "@/stores/useSearchStore";
import { ResultCard } from "./ResultCard";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ResultsWidget({ className }: { className?: string }) {
  const router = useRouter();
  const { searchResult, isSearching, searchError, clearResults, setQuery } =
    useSearchStore();

  useEffect(() => {
    if (!isSearching && !searchError && searchResult?.results.length === 1) {
      router.push(`/apps/${searchResult.results[0].package_name}`);

      setTimeout(() => {
        clearResults();
        setQuery("");
      }, 100);
    }
  }, [searchResult, isSearching, searchError, clearResults, setQuery, router]);

  if (isSearching) {
    return (
      <div className={cn("flex items-center justify-center py-16", className)}>
        <Spinner />
      </div>
    );
  }

  if (searchError) {
    return (
      <p className={cn("px-4 py-8 text-center text-muted-text", className)}>
        {searchError}
      </p>
    );
  }

  if (!searchResult || searchResult.results.length === 0)
    return (
      <h3
        className={cn(
          "p-4 px-4 text-lg gap-2 text-muted-text sm:p-5 sm:px-10 sm:text-[20px]",
          className,
        )}
      >
        Введите запрос и начните поиск. Здесь появятся результаты
      </h3>
    );

  if (searchResult.results.length === 1) {
    return (
      <div className={cn("flex items-center justify-center py-16", className)}>
        <Spinner />
      </div>
    );
  }

  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {searchResult?.results.map((app) => (
        <ResultCard app={app} key={app.package_name} />
      ))}
    </ul>
  );
}

function Spinner() {
  return (
    <svg
      className="h-8 w-8 animate-spin text-muted-text"
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Загрузка"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
