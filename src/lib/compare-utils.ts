import type { App } from "@/lib/api/apps";
import type { CompareItem, CompareStatus } from "@/lib/api/compare";

export type CompareFieldKey =
  | "name"
  | "developer"
  | "category"
  | "age_rating"
  | "rating"
  | "package_name"
  | "store"
  | "store_url";

export type CompareField = {
  key: CompareFieldKey;
  label: string;
  compare: boolean;
};

export const COMPARE_FIELDS: CompareField[] = [
  { key: "name", label: "Название", compare: true },
  { key: "developer", label: "Разработчик", compare: true },
  { key: "category", label: "Категория", compare: true },
  { key: "age_rating", label: "Возраст", compare: true },
  { key: "rating", label: "Оценка", compare: true },
  { key: "package_name", label: "Package name", compare: false },
  { key: "store", label: "Магазин", compare: true },
  { key: "store_url", label: "Ссылка на карточку", compare: false },
];

export type ComparableItem = CompareItem & {
  status: "ok";
  app: App;
};

const STORE_LABELS: Record<string, string> = {
  google_play: "Google Play",
  rustore: "RuStore",
};

export function compareItemKey(item: CompareItem): string {
  return `${item.store}:${item.package_name}`;
}

export function isComparableItem(item: CompareItem): item is ComparableItem {
  return item.status === "ok" && item.app != null;
}

export function getComparableItems(items: CompareItem[]): ComparableItem[] {
  return items.filter(isComparableItem);
}

export function normalizeCompareValue(value: string): string {
  return value.trim().toLowerCase();
}

// package_name и store_url намеренно не участвуют в сравнении.
export function getComparableValue(
  item: ComparableItem,
  field: CompareFieldKey,
): string | null {
  switch (field) {
    case "name":
      return normalizeCompareValue(item.app.name);
    case "developer":
      return normalizeCompareValue(item.app.developer);
    case "category":
      return normalizeCompareValue(item.app.category);
    case "age_rating":
      return normalizeCompareValue(item.app.age_rating);
    case "rating":
      // 0 — не отсутствие данных, а отдельное значение «нет оценок».
      return item.app.rating === 0
        ? "нет оценок"
        : normalizeCompareValue(String(item.app.rating));
    case "store":
      return normalizeCompareValue(item.store);
    case "package_name":
    case "store_url":
      return null;
  }
}

export function getDifferentFields(
  items: CompareItem[],
): Set<CompareFieldKey> {
  const result = new Set<CompareFieldKey>();
  const comparable = getComparableItems(items);

  // Одна колонка — сравнивать не с чем, подсветки нет.
  if (comparable.length < 2) return result;

  for (const field of COMPARE_FIELDS) {
    if (!field.compare) continue;

    const values = comparable.map((item) =>
      getComparableValue(item, field.key),
    );
    if (new Set(values).size > 1) result.add(field.key);
  }

  return result;
}

export function formatRating(rating: number): string {
  return rating === 0 ? "нет оценок" : rating.toString().replace(".", ",");
}

export function getStoreLabel(store: string): string {
  return STORE_LABELS[store] ?? store;
}

export function getStatusMessage(status: CompareStatus): string {
  if (status === "not_found") return "Приложение не найдено в магазине";
  if (status === "unavailable") return "Магазин временно недоступен";
  return "";
}
