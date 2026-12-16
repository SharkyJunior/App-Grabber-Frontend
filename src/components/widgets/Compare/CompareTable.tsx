"use client";

import { useState } from "react";
import type { CompareItem } from "@/lib/api/compare";
import {
  COMPARE_FIELDS,
  compareItemKey,
  getComparableItems,
  getDifferentFields,
} from "@/lib/compare-utils";
import { CompareColumnHeader } from "./CompareColumnHeader";
import { CompareRow } from "./CompareRow";

type Props = {
  items: CompareItem[];
  showDifferences: boolean;
  busyKeys: Set<string>;
  onRemove: (item: CompareItem) => void;
  readOnly?: boolean;
};

export function CompareTable({
  items,
  showDifferences,
  busyKeys,
  onRemove,
  readOnly = false,
}: Props) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const comparableCount = getComparableItems(items).length;
  const differences = getDifferentFields(items);
  const highlightDifferences = showDifferences && comparableCount >= 2;

  return (
    <div className="mt-4 min-w-0" onMouseLeave={() => setHoveredKey(null)}>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full border-separate border-spacing-0 text-left">
          <caption className="sr-only">
            Сравнение выбранных приложений
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                onMouseEnter={() => setHoveredKey(null)}
                className="sticky left-0 z-20 min-w-32 border-b border-r border-border bg-card p-3 text-left align-bottom text-xs font-semibold uppercase tracking-wide text-muted-text sm:min-w-37.5"
              >
                Поле
              </th>
              {items.map((item) => {
                const key = compareItemKey(item);
                return (
                  <CompareColumnHeader
                    key={key}
                    item={item}
                    busy={busyKeys.has(key)}
                    hovered={hoveredKey === key}
                    onHover={() => setHoveredKey(key)}
                    onRemove={() => onRemove(item)}
                    readOnly={readOnly}
                  />
                );
              })}
            </tr>
          </thead>
          <tbody>
            {COMPARE_FIELDS.map((field) => (
              <CompareRow
                key={field.key}
                field={field}
                items={items}
                highlighted={
                  highlightDifferences && differences.has(field.key)
                }
                onHoverColumn={setHoveredKey}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
