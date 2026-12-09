import { ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn, focusRing } from "./cn";

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export function Link({
  href,
  children,
  className,
  ...props
}: {
  href: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className"> & {
    className?: string;
  }) {
  const external = isExternal(href);
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center gap-1 text-link underline underline-offset-2",
        focusRing,
        className,
      )}
      {...props}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {external ? (
        <ArrowUpRight aria-hidden strokeWidth={1.75} size={16} />
      ) : null}
    </a>
  );
}
