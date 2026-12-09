import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../../src/components/ui/button";
import { Panel } from "../../src/components/ui/panel";

const meta = { title: "UI/Panel" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div className="grid max-w-lg gap-4">
      <Panel
        header={<h2 className="text-lg font-semibold">Submissions</h2>}
        actions={<Button variant="secondary">Refresh</Button>}
      >
        <p className="text-sm">No submissions yet.</p>
      </Panel>
      <Panel>
        <p className="text-sm">Panel without a header.</p>
      </Panel>
    </div>
  ),
};
