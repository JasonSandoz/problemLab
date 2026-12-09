import type { ReactNode } from "react";

export function Rows({ children }: { children: ReactNode }) {
  return <div className="grid max-w-3xl gap-4">{children}</div>;
}

export function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <p className="text-xs text-text-muted">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
