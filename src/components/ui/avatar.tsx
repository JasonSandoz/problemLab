import { cn } from "./cn";

const avatarSize = {
  16: "size-4 text-xs",
  20: "size-5 text-xs",
  24: "size-6 text-xs",
  32: "size-8 text-sm",
  48: "size-12 text-base",
  96: "size-24 text-2xl",
} as const;

export type AvatarSize = keyof typeof avatarSize;

type AvatarProps = {
  size: AvatarSize;
  name: string;
  className?: string;
} & ({ src: string; alt: string } | { src?: undefined; alt?: undefined });

export function Avatar(props: AvatarProps) {
  const initial = props.name.trim().charAt(0).toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-subtle text-text",
        avatarSize[props.size],
        props.className,
      )}
      role={props.src ? undefined : "img"}
      aria-label={props.src ? undefined : props.name}
    >
      {props.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar URL is caller-supplied; next/image is not a §7.1 requirement
        <img
          src={props.src}
          alt={props.alt}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden>{initial}</span>
      )}
    </span>
  );
}

export function AvatarStack({
  people,
  max,
  size,
  className,
}: {
  people: Array<
    { name: string } & ({ src: string; alt: string } | { src?: undefined })
  >;
  max: number;
  size: AvatarSize;
  className?: string;
}) {
  const visible = people.slice(0, max);
  const extra = people.length - visible.length;
  return (
    <span className={cn("inline-flex items-center -space-x-2", className)}>
      {visible.map((person, index) =>
        person.src ? (
          <Avatar
            key={`${person.name}-${index}`}
            size={size}
            name={person.name}
            className="ring-2 ring-bg"
            src={person.src}
            alt={person.alt}
          />
        ) : (
          <Avatar
            key={`${person.name}-${index}`}
            size={size}
            name={person.name}
            className="ring-2 ring-bg"
          />
        ),
      )}
      {extra > 0 ? (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-surface-subtle text-xs text-text ring-2 ring-bg",
            avatarSize[size],
            "text-xs",
          )}
        >
          +{extra}
        </span>
      ) : null}
    </span>
  );
}
