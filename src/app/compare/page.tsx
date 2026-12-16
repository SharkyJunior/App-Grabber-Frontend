import type { Metadata } from "next";
import { CompareView } from "@/components/widgets/Compare/CompareView";

export const metadata: Metadata = {
  title: "Сравнение — App Grabber",
};

export default function ComparePage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8 sm:py-12 lg:px-16 lg:py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
          Сравнение
        </h1>
        <p className="max-w-2xl text-base text-muted-text">
          Сопоставьте данные приложений из разных магазинов в одной таблице.
        </p>
      </header>

      <CompareView />
    </main>
  );
}
