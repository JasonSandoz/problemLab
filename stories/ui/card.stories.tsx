import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card } from "../../src/components/ui/card";

const meta = { title: "UI/Card" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Card className="max-w-sm">
      <h2 className="text-lg font-semibold">Draft problem</h2>
      <p className="mt-2 text-sm text-text-muted">
        A bordered surface for a single subject.
      </p>
    </Card>
  ),
};
