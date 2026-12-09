import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Divider } from "../../src/components/ui/divider";

const meta = { title: "UI/Divider" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div className="grid max-w-sm gap-3 text-sm">
      <p>Problem statement</p>
      <Divider />
      <p>Acceptance criteria</p>
    </div>
  ),
};
