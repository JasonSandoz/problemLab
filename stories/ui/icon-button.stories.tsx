import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search } from "lucide-react";
import { IconButton } from "../../src/components/ui/icon-button";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/IconButton" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

const icon = <Search aria-hidden strokeWidth={1.75} size={16} />;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Sizes">
        <IconButton label="Search" size="sm">
          {icon}
        </IconButton>
        <IconButton label="Search" size="md">
          {icon}
        </IconButton>
        <IconButton label="Search" size="lg">
          <Search aria-hidden strokeWidth={1.75} size={20} />
        </IconButton>
      </Row>
      <Row label="Disabled">
        <IconButton label="Search" disabled>
          {icon}
        </IconButton>
      </Row>
    </Rows>
  ),
};
