import { cn } from "@/lib/utils";

export type PromptSelectProps = {
  title?: string;
  onSelect?: (prompt: string) => void;
  onClearHistory?: () => void;
  prompts?: string[];
  className?: string;
};

export function PromptSelect({
  title = "Недавние запросы",
  onSelect,
  prompts,
  className,
  onClearHistory,
}: PromptSelectProps) {
  return (
    <div
      className={cn(
        "mb-4 flex flex-wrap items-center gap-2 px-1 sm:gap-4",
        className,
      )}
    >
      <p className="text-muted-text self-center">{title}:</p>
      {prompts?.map((prompt) => {
        return (
          <button
            className="max-w-full min-h-11 rounded-2xl border border-border bg-card p-2 px-4 text-left text-foreground transition-colors duration-200 break-all hover:bg-surface-hover lg:min-h-0"
            key={prompt}
            type="button"
            onClick={() => onSelect?.(prompt)}
          >
            {prompt}
          </button>
        );
      })}
      {onClearHistory && (
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex min-h-11 items-center self-center rounded-sm text-accent underline transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:mx-2 lg:min-h-0"
        >
          Очистить историю
        </button>
      )}
    </div>
  );
}
