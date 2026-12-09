import { Bot } from "lucide-react";
import { cn } from "./cn";

const avatarSize = {
  16: "size-4",
  20: "size-5",
  24: "size-6",
  32: "size-8",
  48: "size-12",
  96: "size-24",
} as const;

const glyphSize = {
  16: 8,
  20: 8,
  24: 10,
  32: 12,
  48: 16,
  96: 20,
} as const;

export type AvatarSize = keyof typeof avatarSize;

export type AvatarActor = "user" | "agent" | "team";

const shape = {
  user: "rounded-full",
  agent: "rounded-[20%]",
  team: "[clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)]",
} as const;

export type AvatarPerson = {
  actor: AvatarActor;
  name: string;
  handle: string;
} & ({ src: string; alt: string } | { src?: undefined; alt?: undefined });

type AvatarProps = AvatarPerson & {
  size: AvatarSize;
  className?: string;
};

function hashHandle(handle: string) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < handle.length; index += 1) {
    hash ^= handle.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function Identicon({ handle, name }: { handle: string; name: string }) {
  const hash = hashHandle(handle);
  const cells: Array<{ x: number; y: number }> = [];
  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const bit = (hash >>> (row * 3 + column)) & 1;
      if (bit !== 1) continue;
      cells.push({ x: column, y: row });
      const mirror = 4 - column;
      if (mirror !== column) cells.push({ x: mirror, y: row });
    }
  }
  return (
    <svg viewBox="0 0 5 5" role="img" aria-label={name} className="size-full">
      {/* TODO AMD-0033 */}
      <rect width="5" height="5" fill="var(--color-surface-subtle)" />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width="1"
          height="1"
          fill="var(--color-text-muted)"
        />
      ))}
    </svg>
  );
}

export function Avatar({
  actor,
  size,
  name,
  handle,
  className,
  ...image
}: AvatarProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0",
        avatarSize[size],
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex size-full items-center justify-center overflow-hidden bg-surface-subtle",
          shape[actor],
        )}
      >
        {image.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- avatar URL is caller-supplied; next/image is not a §7.1 requirement
          <img
            src={image.src}
            alt={image.alt}
            className="size-full object-cover"
          />
        ) : (
          <Identicon handle={handle} name={name} />
        )}
      </span>
      {actor === "agent" ? (
        <Bot
          aria-hidden
          strokeWidth={1.75}
          size={glyphSize[size]}
          className="absolute right-0 bottom-0 text-text"
        />
      ) : null}
    </span>
  );
}

export function AvatarStack({
  people,
  max,
  size,
  className,
}: {
  people: readonly AvatarPerson[];
  max: number;
  size: AvatarSize;
  className?: string;
}) {
  const visible = people.slice(0, max);
  const extra = people.length - visible.length;
  return (
    <span className={cn("inline-flex items-center -space-x-2", className)}>
      {visible.map((person, index) => (
        <Avatar
          key={`${person.handle}-${index}`}
          {...person}
          size={size}
          className="ring-2 ring-bg"
        />
      ))}
      {extra > 0 ? (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-surface-subtle text-xs text-text ring-2 ring-bg",
            avatarSize[size],
          )}
        >
          +{extra}
        </span>
      ) : null}
    </span>
  );
}
