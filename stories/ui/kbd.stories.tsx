import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Kbd } from "../../src/components/ui/kbd";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Kbd" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Shortcut">
        <span className="inline-flex items-center gap-1 text-sm">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </Row>
    </Rows>
  ),
};
