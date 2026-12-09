import { cn } from "./cn";

export function Spinner({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  const decorative = label === undefined;
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn(
        "size-4 animate-spin motion-reduce:animate-none",
        className,
      )}
      role={decorative ? undefined : "status"}
      aria-hidden={decorative ? true : undefined}
      aria-label={label}
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="24 14"
      />
    </svg>
  );
}
