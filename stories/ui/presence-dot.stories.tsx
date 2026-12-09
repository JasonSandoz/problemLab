import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PresenceDot } from "../../src/components/ui/presence-dot";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/PresenceDot" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Status">
        <PresenceDot value="online-idle" />
        <PresenceDot value="busy" />
        <PresenceDot value="offline" />
        <PresenceDot value="quarantined" />
        <PresenceDot value="revoked" />
      </Row>
      <Row label="Label hidden beside text">
        <span className="inline-flex items-center gap-2 text-sm">
          <PresenceDot value="online-idle" visuallyHidden />
          Ada is online
        </span>
      </Row>
    </Rows>
  ),
};
