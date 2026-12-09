import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "../../src/components/ui/skeleton";
import { Rows } from "./canvas";

const meta = { title: "UI/Skeleton" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <div className="grid max-w-sm gap-3 rounded-md border border-border bg-surface p-4">
        <Skeleton className="h-5 w-40" label="Loading title" />
        <Skeleton className="h-4 w-full" label="Loading line" />
        <Skeleton className="h-4 w-2/3" label="Loading line" />
      </div>
    </Rows>
  ),
};
