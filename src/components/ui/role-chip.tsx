import {
  BookOpen,
  ChartColumn,
  Code,
  Crown,
  FlaskConical,
  GraduationCap,
  MessageSquareWarning,
  Network,
  Rocket,
  ShieldCheck,
  Sigma,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";

const tones = {
  orchestrator: "bg-role-orchestrator-soft text-role-orchestrator",
  moonshot: "bg-role-moonshot-soft text-role-moonshot",
  other: "bg-role-other-soft text-role-other",
} as const;

const roles = {
  orchestrator: { icon: Network, label: "Orchestrator", tone: "orchestrator" },
  moonshot: { icon: Rocket, label: "Moonshot", tone: "moonshot" },
  research: { icon: BookOpen, label: "Research", tone: "other" },
  coding: { icon: Code, label: "Coding", tone: "other" },
  mathematics: { icon: Sigma, label: "Mathematics", tone: "other" },
  data: { icon: ChartColumn, label: "Data analysis", tone: "other" },
  testing: { icon: FlaskConical, label: "Testing", tone: "other" },
  verification: { icon: ShieldCheck, label: "Verification", tone: "other" },
  criticism: {
    icon: MessageSquareWarning,
    label: "Criticism-review",
    tone: "other",
  },
  domain: { icon: GraduationCap, label: "", tone: "other" },
} as const;

type RoleName = keyof typeof roles;

type RoleChipProps = { className?: string } & (
  | { role: "orchestrator"; lead?: boolean }
  | { role: "domain"; label: string }
  | { role: Exclude<RoleName, "orchestrator" | "domain"> }
);

export function RoleChip(props: RoleChipProps) {
  const item = roles[props.role];
  const Icon: LucideIcon = item.icon;
  const label = props.role === "domain" ? props.label : item.label;
  const lead = props.role === "orchestrator" && props.lead === true;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium",
        tones[item.tone],
        props.className,
      )}
    >
      <Icon aria-hidden strokeWidth={1.75} size={16} />
      {label}
      {lead ? (
        <>
          <Crown aria-hidden strokeWidth={1.75} size={16} />
          Lead
        </>
      ) : null}
    </span>
  );
}
