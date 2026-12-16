import { CloseIcon } from "@/components/icons";
import type { CompareItem } from "@/lib/api/compare";
import { getStatusMessage, getStoreLabel } from "@/lib/compare-utils";
import { cn } from "@/lib/utils";

type Props = {
  item: CompareItem;
  busy: boolean;
  hovered: boolean;
  onHover: () => void;
  onRemove: () => void;
  readOnly?: boolean;
};

export function CompareColumnHeader({
  item,
  busy,
  hovered,
  onHover,
  onRemove,
  readOnly = false,
}: Props) {
  const app = item.app ?? null;
  const title = app?.name ?? item.package_name;
  const subtitle = app?.developer ?? getStatusMessage(item.status);

  return (
    <th
      scope="col"
      onMouseEnter={onHover}
      className="group min-w-50 border-b border-r border-border bg-card p-3 align-top text-left font-normal sm:min-w-55"
    >
      <div className="flex items-start justify-between gap-2">
        {app?.icon_url ? (
          // Иконка приходит из магазина и должна рендериться обычным <img>.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={app.icon_url}
            alt={app.name}
            width={64}
            height={64}
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-xl border border-border-subtle bg-surface-muted object-cover sm:h-16 sm:w-16"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-subtle text-lg font-bold text-accent sm:h-16 sm:w-16 sm:text-xl"
          >
            {app ? title.charAt(0).toUpperCase() : "?"}
          </span>
        )}

        {!readOnly && (
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            aria-label="Удалить из сравнения"
            title="Удалить из сравнения"
            aria-busy={busy}
            className={cn(
              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-text transition-colors",
              "hover:bg-surface hover:text-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card",
              "pointer-events-none opacity-0",
              "group-focus-within:pointer-events-auto group-focus-within:opacity-100",
              "focus-visible:pointer-events-auto focus-visible:opacity-100",
              "[@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100",
              hovered && "pointer-events-auto opacity-100",
              busy && "opacity-50",
            )}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mt-3 min-w-0">
        <p className="wrap-break-word text-sm font-semibold text-foreground">
          {title}
        </p>
        {subtitle && (
          <p className="mt-0.5 wrap-break-word text-xs text-muted-text">
            {subtitle}
          </p>
        )}
        {app && (
          <p className="mt-1 break-all font-mono text-xs text-muted-text">
            {item.package_name}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-text">
            {getStoreLabel(item.store)}
          </span>
          {item.stale && (
            <span className="text-[11px] font-medium text-warning">
              данные могли устареть
            </span>
          )}
        </div>
      </div>
    </th>
  );
}
