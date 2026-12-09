import type { ReactNode } from "react";
import { cn } from "./cn";

export function Panel({
  header,
  actions,
  children,
  className,
}: {
  header?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-md border border-border bg-surface", className)}
    >
      {header || actions ? (
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>{header}</div>
          {actions ? (
            <div className="flex items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}
      <div className="p-4">{children}</div>
    </section>
  );
}
