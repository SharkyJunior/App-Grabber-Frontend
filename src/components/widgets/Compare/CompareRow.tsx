import type { CompareItem } from "@/lib/api/compare";
import {
  compareItemKey,
  formatRating,
  getStatusMessage,
  getStoreLabel,
  type CompareField,
  type CompareFieldKey,
} from "@/lib/compare-utils";
import { cn } from "@/lib/utils";

type Props = {
  field: CompareField;
  items: CompareItem[];
  highlighted: boolean;
  onHoverColumn: (key: string | null) => void;
};

export function CompareRow({
  field,
  items,
  highlighted,
  onHoverColumn,
}: Props) {
  return (
    <tr>
      <th
        scope="row"
        onMouseEnter={() => onHoverColumn(null)}
        className={cn(
          "sticky left-0 z-10 min-w-[128px] border-b border-r border-border bg-card p-3 text-left align-top text-sm font-normal text-muted-text sm:min-w-[150px]",
          highlighted && "bg-error-subtle text-error",
        )}
      >
        {field.label}
      </th>

      {items.map((item) => {
        const itemKey = compareItemKey(item);
        const isComparable = item.status === "ok" && item.app != null;
        const red = highlighted && isComparable;

        return (
          <td
            key={itemKey}
            onMouseEnter={() => onHoverColumn(itemKey)}
            className={cn(
              "min-w-[200px] border-b border-r border-border bg-card p-3 align-top text-sm text-foreground sm:min-w-[220px]",
              highlighted && "bg-error-subtle",
              red && "text-error",
            )}
          >
            <CompareValue
              item={item}
              field={field.key}
              highlighted={red}
            />
          </td>
        );
      })}
    </tr>
  );
}

function CompareValue({
  item,
  field,
  highlighted,
}: {
  item: CompareItem;
  field: CompareFieldKey;
  highlighted: boolean;
}) {
  const app = item.app;

  if (item.status !== "ok" || !app) {
    if (field === "name") {
      return (
        <span className="text-muted-text">
          {getStatusMessage(item.status)}
        </span>
      );
    }
    if (field === "package_name") {
      return (
        <span className="break-all font-mono text-muted-text">
          {item.package_name}
        </span>
      );
    }
    if (field === "store") {
      return <span className="text-muted-text">{getStoreLabel(item.store)}</span>;
    }
    return <span className="text-muted-text">—</span>;
  }

  switch (field) {
    case "name":
      return app.name || "—";
    case "developer":
      return app.developer || "—";
    case "category":
      return app.category || "—";
    case "age_rating":
      return app.age_rating || "—";
    case "rating":
      return (
        <span className="inline-flex items-center gap-2">
          <StarIcon
            className={cn(
              "h-4 w-4 shrink-0",
              highlighted ? "text-error" : "text-rating",
            )}
          />
          <span
            className={cn(
              app.rating === 0 && !highlighted && "text-muted-text",
            )}
          >
            {formatRating(app.rating)}
          </span>
        </span>
      );
    case "package_name":
      return <span className="break-all font-mono">{app.package_name}</span>;
    case "store":
      return getStoreLabel(item.store);
    case "store_url":
      return app.store_url ? (
        <a
          href={app.store_url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "break-all text-accent hover:underline",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            highlighted && "text-error",
          )}
        >
          {app.store_url}
        </a>
      ) : (
        "—"
      );
  }
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9 4.8 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
    </svg>
  );
}
