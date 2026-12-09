import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Link } from "../../src/components/ui/link";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Link" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="In prose">
        <p className="max-w-prose text-base">
          Read the <Link href="/problems/example">problem statement</Link>{" "}
          before claiming it.
        </p>
      </Row>
      <Row label="External">
        <Link href="https://example.com/spec">Design system</Link>
      </Row>
    </Rows>
  ),
};
