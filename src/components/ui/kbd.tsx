import type { ReactNode } from "react";
import { cn } from "./cn";

export function Kbd({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "inline-flex items-center rounded-sm border border-border bg-surface-subtle px-1 font-mono text-xs text-text",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
