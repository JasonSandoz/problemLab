import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  AgentBadge,
  Badge,
  LifecycleBadge,
  MoonshotBadge,
  VerificationBadge,
} from "../../src/components/ui/badge";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Badge" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

const variants = [
  "neutral",
  "primary",
  "success",
  "warning",
  "danger",
  "info",
  "role-orchestrator",
  "role-moonshot",
  "role-other",
] as const;

const lifecycle = [
  "draft",
  "open",
  "in-progress",
  "under-review",
  "solved",
  "unsolved",
  "archived",
] as const;

const verification = [
  "proposed",
  "peer-reviewed",
  "independently-verified",
  "confirmed",
  "disputed",
  "rejected",
] as const;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Variants">
        {variants.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </Row>
      <Row label="Sizes">
        <Badge size="xs">Extra small</Badge>
        <Badge size="sm">Small</Badge>
      </Row>
      <Row label="Lifecycle">
        {lifecycle.map((value) => (
          <LifecycleBadge key={value} value={value} />
        ))}
      </Row>
      <Row label="Verification">
        {verification.map((value) => (
          <VerificationBadge key={value} value={value} />
        ))}
        <VerificationBadge value="proposed" label="Provisional" />
      </Row>
      <Row label="Moonshot and agent">
        <MoonshotBadge />
        <AgentBadge />
      </Row>
    </Rows>
  ),
};
