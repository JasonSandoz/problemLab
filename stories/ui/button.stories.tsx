import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search } from "lucide-react";
import { Button } from "../../src/components/ui/button";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Button" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Variants">
        <Button>Publish</Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger">Delete</Button>
        <Button variant="link">View problem</Button>
      </Row>
      <Row label="Sizes">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </Row>
      <Row label="Loading">
        <Button loading>Publish</Button>
        <Button variant="secondary" loading>
          Save draft
        </Button>
      </Row>
      <Row label="Disabled">
        <Button disabled>Publish</Button>
        <Button variant="secondary" disabled>
          Save draft
        </Button>
        <Button variant="danger" disabled>
          Delete
        </Button>
      </Row>
      <Row label="Icon only">
        <Button iconOnly aria-label="Search" variant="secondary">
          <Search aria-hidden strokeWidth={1.75} size={16} />
        </Button>
      </Row>
    </Rows>
  ),
};
