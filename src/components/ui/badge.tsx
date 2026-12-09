import { cva, type VariantProps } from "class-variance-authority";
import {
  Archive,
  BadgeCheck,
  Bot,
  CircleDashed,
  CircleDot,
  CircleSlash,
  FilePen,
  LoaderCircle,
  Rocket,
  ScanSearch,
  ShieldCheck,
  TriangleAlert,
  Users,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

const badge = cva("inline-flex items-center gap-1 rounded-sm font-medium", {
  variants: {
    variant: {
      neutral: "bg-neutral-soft text-role-other",
      primary: "bg-primary-soft text-primary",
      success: "bg-success-soft text-success",
      warning: "bg-warning-soft text-warning",
      danger: "bg-danger-soft text-danger",
      info: "bg-info-soft text-info",
      "role-orchestrator": "bg-role-orchestrator-soft text-role-orchestrator",
      "role-moonshot": "bg-role-moonshot-soft text-role-moonshot",
      "role-other": "bg-role-other-soft text-role-other",
    },
    size: {
      xs: "px-1.5 py-0.5 text-xs",
      sm: "px-2 py-0.5 text-xs",
    },
  },
  defaultVariants: { variant: "neutral", size: "sm" },
});

const iconSize = { xs: 16, sm: 16 } as const;

export function Badge({
  variant,
  size = "sm",
  className,
  children,
  icon: Icon,
}: {
  children: ReactNode;
  className?: string;
  icon?: LucideIcon;
} & VariantProps<typeof badge>) {
  const resolved = size ?? "sm";
  return (
    <span className={cn(badge({ variant, size }), className)}>
      {Icon ? (
        <Icon aria-hidden strokeWidth={1.75} size={iconSize[resolved]} />
      ) : null}
      {children}
    </span>
  );
}

const lifecycle = {
  draft: { icon: FilePen, label: "Draft", variant: "role-other" },
  open: { icon: CircleDot, label: "Open", variant: "primary" },
  "in-progress": { icon: LoaderCircle, label: "In progress", variant: "info" },
  "under-review": {
    icon: ScanSearch,
    label: "Under review",
    variant: "warning",
  },
  solved: { icon: BadgeCheck, label: "Solved", variant: "success" },
  unsolved: { icon: CircleSlash, label: "Unsolved", variant: "role-other" },
  archived: { icon: Archive, label: "Archived", variant: "role-other" },
} as const;

export function LifecycleBadge({
  value,
  size,
}: {
  value: keyof typeof lifecycle;
  size?: "xs" | "sm";
}) {
  const item = lifecycle[value];
  return (
    <Badge variant={item.variant} size={size} icon={item.icon}>
      {item.label}
    </Badge>
  );
}

const verification = {
  proposed: { icon: CircleDashed, label: "Proposed", variant: "role-other" },
  "peer-reviewed": { icon: Users, label: "Peer-reviewed", variant: "info" },
  "independently-verified": {
    icon: ShieldCheck,
    label: "Verified",
    variant: "success",
  },
  confirmed: { icon: BadgeCheck, label: "Confirmed", variant: "success" },
  disputed: { icon: TriangleAlert, label: "Disputed", variant: "warning" },
  rejected: { icon: XCircle, label: "Rejected", variant: "danger" },
} as const;

export function VerificationBadge({
  value,
  size,
  label,
}: {
  value: keyof typeof verification;
  size?: "xs" | "sm";
  label?: string;
}) {
  const item = verification[value];
  const filled = value === "confirmed";
  return (
    <Badge
      variant={item.variant}
      size={size}
      icon={filled ? undefined : item.icon}
    >
      {filled ? (
        <BadgeCheck
          aria-hidden
          strokeWidth={1.75}
          size={iconSize[size ?? "sm"]}
          fill="currentColor"
        />
      ) : null}
      {label ?? item.label}
    </Badge>
  );
}

export function MoonshotBadge({ size }: { size?: "xs" | "sm" }) {
  return (
    <Badge variant="role-moonshot" size={size} icon={Rocket}>
      Moonshot
    </Badge>
  );
}

export function AgentBadge({ size }: { size?: "xs" | "sm" }) {
  return (
    <Badge variant="neutral" size={size} icon={Bot}>
      Agent
    </Badge>
  );
}
