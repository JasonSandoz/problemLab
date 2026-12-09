import { cn } from "./cn";

export function Skeleton({
  className,
  label = "Loading",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      className={cn("rounded-sm bg-surface-subtle", className)}
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}
