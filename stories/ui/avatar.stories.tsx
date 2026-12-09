import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, AvatarStack } from "../../src/components/ui/avatar";
import { Row, Rows } from "./canvas";

const meta = { title: "UI/Avatar" } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

const sizes = [16, 20, 24, 32, 48, 96] as const;

export const States: Story = {
  render: () => (
    <Rows>
      <Row label="Fallback initial">
        {sizes.map((size) => (
          <Avatar key={size} size={size} name="Ada Lovelace" />
        ))}
      </Row>
      <Row label="Stack">
        <AvatarStack
          size={32}
          max={3}
          people={[
            { name: "Ada Lovelace" },
            { name: "Grace Hopper" },
            { name: "Katherine Johnson" },
            { name: "Margaret Hamilton" },
            { name: "Radia Perlman" },
          ]}
        />
      </Row>
    </Rows>
  ),
};
