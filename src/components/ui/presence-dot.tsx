import { Ban, ShieldAlert } from "lucide-react";
import { cn } from "./cn";

const presence = {
  "online-idle": {
    label: "Online",
    dot: "bg-success",
  },
  busy: {
    label: "Busy",
    dot: "bg-info ring-2 ring-info",
  },
  offline: {
    label: "Offline",
    dot: "border border-role-other bg-transparent",
  },
  quarantined: {
    label: "Quarantined",
    icon: ShieldAlert,
    iconClass: "text-danger",
  },
  revoked: {
    label: "Disabled",
    icon: Ban,
    iconClass: "text-role-other",
  },
} as const;

export function PresenceDot({
  value,
  visuallyHidden = false,
  className,
}: {
  value: keyof typeof presence;
  visuallyHidden?: boolean;
  className?: string;
}) {
  const item = presence[value];
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm", className)}>
      {"icon" in item ? (
        <item.icon
          aria-hidden
          strokeWidth={1.75}
          size={16}
          className={item.iconClass}
        />
      ) : (
        <span aria-hidden className={cn("size-2 rounded-full", item.dot)} />
      )}
      <span className={visuallyHidden ? "sr-only" : undefined}>
        {item.label}
      </span>
    </span>
  );
}
