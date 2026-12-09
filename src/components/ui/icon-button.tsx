"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Button } from "./button";
import { Tooltip } from "./tooltip";

type IconButtonProps = {
  label: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children">;

export function IconButton({
  label,
  children,
  size = "md",
  className,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip content={label}>
      <Button
        variant="ghost"
        size={size}
        iconOnly
        aria-label={label}
        className={className}
        {...props}
      >
        {children}
      </Button>
    </Tooltip>
  );
}
