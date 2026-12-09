import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn, focusRing } from "./cn";
import { Spinner } from "./spinner";

const button = cva(
  [
    "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium",
    "transition-colors duration-[var(--duration-hover)] ease-[var(--ease-standard)]",
    "motion-reduce:transition-none motion-reduce:active:translate-y-0 active:translate-y-px",
    "disabled:pointer-events-none data-[state=disabled]:bg-surface data-[state=disabled]:text-text-muted data-[state=disabled]:shadow-none",
    focusRing,
  ].join(" "),
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-solid hover:bg-primary-hover",
        secondary:
          "border border-border bg-surface text-text hover:bg-surface-subtle",
        ghost: "bg-transparent text-text hover:bg-surface-subtle",
        // TODO AMD-0033 danger-hover
        danger: "bg-danger text-on-solid",
        link: "bg-transparent text-link underline underline-offset-2",
      },
      size: {
        sm: "h-8 px-2",
        md: "h-9 px-3",
        lg: "h-10 px-4",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
    compoundVariants: [{ variant: "link", class: "h-auto px-0" }],
  },
);

const square = { sm: "w-8", md: "w-9", lg: "w-10" } as const;

type ButtonProps = {
  loading?: boolean;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "className"> &
  VariantProps<typeof button> &
  (
    | { iconOnly?: false; "aria-label"?: string; className?: string }
    | { iconOnly: true; "aria-label": string; className?: string }
  );

export function Button({
  variant,
  size,
  loading = false,
  iconOnly = false,
  className,
  children,
  disabled,
  type = "button",
  "aria-label": ariaLabel,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        button({ variant, size }),
        iconOnly && `${square[size ?? "md"]} px-0`,
        "relative",
        className,
      )}
      data-state={disabled ? "disabled" : undefined}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={
        ariaLabel ??
        (loading && typeof children === "string" ? children : undefined)
      }
      {...props}
    >
      <span
        className={cn("inline-flex items-center gap-2", loading && "invisible")}
      >
        {children}
      </span>
      {loading ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      ) : null}
    </button>
  );
}
