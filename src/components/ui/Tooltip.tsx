"use client";

import { cn } from "@/lib/utils";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

const EDGE_GAP = 8;

export function Tooltip({
  content,
  children,
  className,
  side = "top",
}: {
  content: string;
  children: ReactNode;
  className?: string;
  side?: "top" | "bottom" | "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const show = () => {
    const trigger = rootRef.current;
    const bubble = bubbleRef.current;

    if (trigger && bubble) {
      const rect = trigger.getBoundingClientRect();

      // Держим подсказку внутри viewport по горизонтали (или вертикали
      // для боковых вариантов), сдвигая её от центра триггера.
      if (side === "top" || side === "bottom") {
        const half = bubble.offsetWidth / 2;
        const center = rect.left + rect.width / 2;
        const min = EDGE_GAP + half;
        const max = window.innerWidth - EDGE_GAP - half;
        const clamped = Math.min(Math.max(center, min), max);
        setShift(clamped - center);
      } else {
        const half = bubble.offsetHeight / 2;
        const center = rect.top + rect.height / 2;
        const min = EDGE_GAP + half;
        const max = window.innerHeight - EDGE_GAP - half;
        const clamped = Math.min(Math.max(center, min), max);
        setShift(clamped - center);
      }
    }

    setOpen(true);
  };

  const hide = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const isHorizontal = side === "top" || side === "bottom";

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      aria-describedby={open ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") show();
      }}
      className={cn(
        "relative inline-flex max-w-full items-center rounded-sm",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      {children}

      <div
        id={id}
        ref={bubbleRef}
        role="tooltip"
        aria-hidden={!open}
        style={{
          ...(isHorizontal
            ? { left: `calc(50% + ${shift}px)`, transform: "translateX(-50%)" }
            : { top: `calc(50% + ${shift}px)`, transform: "translateY(-50%)" }),
        }}
        className={cn(
          "pointer-events-none absolute z-50 w-max max-w-[calc(100vw-2rem)] whitespace-normal rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-md transition-opacity duration-150",
          open ? "opacity-100" : "opacity-0",
          side === "top" && "bottom-full mb-2",
          side === "bottom" && "top-full mt-2",
          side === "left" && "right-full mr-2",
          side === "right" && "left-full ml-2",
        )}
      >
        {content}
        <div
          aria-hidden="true"
          style={{
            ...(isHorizontal
              ? { left: `calc(50% - ${shift}px)` }
              : { top: `calc(50% - ${shift}px)` }),
          }}
          className={cn(
            "absolute h-2 w-2 rotate-45 bg-foreground",
            side === "top" && "-bottom-1",
            side === "bottom" && "-top-1",
            side === "left" && "-right-1",
            side === "right" && "-left-1",
          )}
        />
      </div>
    </div>
  );
}
