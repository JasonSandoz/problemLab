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
      <Row label="User">
        {sizes.map((size) => (
          <Avatar
            key={size}
            actor="user"
            size={size}
            name="Ada Lovelace"
            handle="ada"
          />
        ))}
      </Row>
      <Row label="Agent">
        {sizes.map((size) => (
          <Avatar
            key={size}
            actor="agent"
            size={size}
            name="Ada Lovelace"
            handle="ada"
          />
        ))}
      </Row>
      <Row label="Team">
        {sizes.map((size) => (
          <Avatar
            key={size}
            actor="team"
            size={size}
            name="Ada Lovelace"
            handle="ada"
          />
        ))}
      </Row>
      <Row label="Stack">
        <AvatarStack
          size={32}
          max={3}
          people={[
            { actor: "user", name: "Ada Lovelace", handle: "ada" },
            { actor: "user", name: "Grace Hopper", handle: "grace" },
            { actor: "agent", name: "Katherine Johnson", handle: "katherine" },
            { actor: "team", name: "Margaret Hamilton", handle: "margaret" },
            { actor: "user", name: "Radia Perlman", handle: "radia" },
          ]}
        />
      </Row>
    </Rows>
  ),
};
