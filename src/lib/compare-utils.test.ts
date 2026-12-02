import { describe, expect, it } from "vitest";
import type { App } from "@/lib/api/apps";
import type { CompareItem } from "@/lib/api/compare";
import {
  formatRating,
  getComparableItems,
  getComparableValue,
  getDifferentFields,
  getStatusMessage,
  isComparableItem,
  normalizeCompareValue,
} from "./compare-utils";

function makeApp(overrides: Partial<App> = {}): App {
  return {
    package_name: "com.example.app",
    store_url: "https://play.google.com/store/apps/details?id=com.example.app",
    name: "Example",
    developer: "Example Developer",
    icon_url: "https://example.com/icon.png",
    category: "Tools",
    rating: 4.5,
    age_rating: "3+",
    ...overrides,
  };
}

function makeItem(overrides: Partial<CompareItem> = {}): CompareItem {
  return {
    store: "google_play",
    package_name: "com.example.app",
    added_at: "2026-01-01T00:00:00Z",
    status: "ok",
    stale: false,
    app: makeApp(),
    ...overrides,
  };
}

describe("compare-utils", () => {
  it("normalizes values by trimming and lowercasing", () => {
    expect(normalizeCompareValue("  Duolingo ")).toBe("duolingo");

    const first = makeItem({ app: makeApp({ name: "  Duolingo " }) });
    const second = makeItem({
      app: makeApp({
        name: "duolingo",
        developer: "Duolingo Inc.",
        package_name: "com.duolingo.other",
      }),
    });

    const differences = getDifferentFields([first, second]);
    expect(differences.has("name")).toBe(false);
    expect(differences.has("developer")).toBe(true);
  });

  it("treats rating 0 as a separate value", () => {
    const first = makeItem({ app: makeApp({ rating: 0 }) });
    const second = makeItem({ app: makeApp({ rating: 0 }) });
    const rated = makeItem({ app: makeApp({ rating: 4.2 }) });

    const comparable = getComparableItems([first])[0];
    expect(getComparableValue(comparable, "rating")).toBe("нет оценок");
    expect(getDifferentFields([first, second]).has("rating")).toBe(false);
    expect(getDifferentFields([first, rated]).has("rating")).toBe(true);
    expect(formatRating(0)).toBe("нет оценок");
    expect(formatRating(4.2)).toBe("4,2");
  });

  it("never compares package_name or store_url", () => {
    const first = makeItem({
      package_name: "com.example.first",
      app: makeApp({
        package_name: "com.example.first",
        store_url: "https://play.google.com/store/apps/details?id=first",
      }),
    });
    const second = makeItem({
      package_name: "com.example.second",
      app: makeApp({
        package_name: "com.example.second",
        store_url: "https://play.google.com/store/apps/details?id=second",
      }),
    });

    const values = getComparableItems([first, second]);
    expect(values).toHaveLength(2);
    expect(getComparableValue(values[0], "package_name")).toBeNull();
    expect(getComparableValue(values[0], "store_url")).toBeNull();

    const differences = getDifferentFields([first, second]);
    expect(differences.has("package_name")).toBe(false);
    expect(differences.has("store_url")).toBe(false);
    expect(differences.size).toBe(0);
  });

  it("ignores not_found and unavailable columns", () => {
    const first = makeItem({ app: makeApp({ name: "Alpha" }) });
    const second = makeItem({
      store: "rustore",
      app: makeApp({ name: "Beta" }),
      status: "not_found",
    });
    const third = makeItem({
      store: "apkpure",
      status: "unavailable",
    });

    expect(isComparableItem(second)).toBe(false);
    expect(isComparableItem(third)).toBe(false);
    expect(getComparableItems([first, second, third])).toHaveLength(1);
    expect(getDifferentFields([first, second, third]).size).toBe(0);
    expect(getStatusMessage("not_found")).toBe(
      "Приложение не найдено в магазине",
    );
    expect(getStatusMessage("unavailable")).toBe(
      "Магазин временно недоступен",
    );
  });

  it("reports different stores as a difference", () => {
    const first = makeItem({ store: "google_play" });
    const second = makeItem({ store: "rustore" });

    expect(getDifferentFields([first, second])).toEqual(
      new Set(["store"]),
    );
  });

  it("does not highlight anything with a single comparable column", () => {
    const first = makeItem({ app: makeApp({ name: "Alpha" }) });
    const missing = makeItem({ status: "not_found", app: undefined });

    expect(getDifferentFields([first, missing]).size).toBe(0);
  });
});
