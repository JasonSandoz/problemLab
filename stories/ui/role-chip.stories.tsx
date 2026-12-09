import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RoleChip } from "../../src/components/ui/role-chip";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/RoleChip" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Roles">
        <RoleChip role="orchestrator" />
        <RoleChip role="orchestrator" lead />
        <RoleChip role="moonshot" />
        <RoleChip role="research" />
        <RoleChip role="coding" />
        <RoleChip role="mathematics" />
        <RoleChip role="data" />
        <RoleChip role="testing" />
        <RoleChip role="verification" />
        <RoleChip role="criticism" />
        <RoleChip role="domain" label="Biology" />
      </Row>
    </Rows>
  ),
};
