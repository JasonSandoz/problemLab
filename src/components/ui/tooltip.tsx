"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";
import { cn } from "./cn";

export function Tooltip({
  content,
  children,
  defaultOpen = false,
}: {
  content: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <TooltipPrimitive.Provider delayDuration={500}>
      <TooltipPrimitive.Root defaultOpen={defaultOpen}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Content
          side="bottom"
          sideOffset={6}
          className={cn(
            "z-tooltip max-w-xs rounded-sm border border-border bg-surface-raised px-2 py-1 text-sm text-text shadow-1",
          )}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
