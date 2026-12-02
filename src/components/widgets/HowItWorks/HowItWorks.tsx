import { cn } from "@/lib/utils";
import type { HowItWorksProps, Step } from "./types";

export function HowItWorks({
  title = "Как это работает",
  steps,
  className,
}: HowItWorksProps) {
  return (
    <div className={cn(className)}>
      {/* Мобильная и планшетная версия — сворачиваемый блок под результатами */}
      <details className="group rounded-2xl border border-border bg-card p-4 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-xl font-bold tracking-tight text-foreground [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown className="h-5 w-5 shrink-0 text-muted-text transition-transform group-open:rotate-180" />
        </summary>
        <Steps steps={steps} compact />
      </details>

      {/* Десктоп — прежняя колонка справа */}
      <section
        aria-labelledby="how-it-works-heading"
        className="hidden flex-col gap-8 lg:flex"
      >
        <h2
          id="how-it-works-heading"
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          {title}
        </h2>

        <Steps steps={steps} />
      </section>
    </div>
  );
}

function Steps({ steps, compact = false }: { steps: Step[]; compact?: boolean }) {
  return (
    <ol className={cn("flex flex-col", compact ? "mt-4 gap-4" : "gap-8")}>
      {steps.map((step, i) => (
        <li
          key={i}
          className={cn("flex items-start", compact ? "gap-3" : "gap-6")}
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-md font-bold text-background"
          >
            {i + 1}
          </span>

          <p
            className={cn(
              "pt-1 leading-snug text-muted-text",
              compact ? "text-base" : "text-lg",
            )}
          >
            <strong className="font-bold text-foreground">{step.title}</strong>{" "}
            {step.text}
          </p>
        </li>
      ))}
    </ol>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 8l5 5 5-5" />
    </svg>
  );
}
