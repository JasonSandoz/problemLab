import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Spinner } from "../../src/components/ui/spinner";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Spinner" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Decorative">
        <Spinner />
      </Row>
      <Row label="Status">
        <Spinner label="Loading" />
      </Row>
    </Rows>
  ),
};
