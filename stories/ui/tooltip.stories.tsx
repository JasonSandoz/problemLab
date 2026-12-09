import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../../src/components/ui/button";
import { Tooltip } from "../../src/components/ui/tooltip";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Tooltip" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Open">
        <Tooltip content="Search problems" defaultOpen>
          <Button variant="secondary">Search</Button>
        </Tooltip>
      </Row>
    </Rows>
  ),
};
