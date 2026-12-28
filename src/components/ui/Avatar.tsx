import Image from "next/image";
import { cn } from "@/lib/cn";

const sizes = {
  sm: { pixels: 24, className: "type-xs-semibold size-6" },
  md: { pixels: 32, className: "type-xs-semibold size-8" },
  lg: { pixels: 48, className: "type-base-semibold size-12" },
  xl: { pixels: 56, className: "type-lg size-14" },
};

interface AvatarProps {
  name: string;
  /** Picture path. Without one, the person's initials are shown. */
  src?: string;
  size?: keyof typeof sizes;
  /** Set when the name is already written next to the picture. */
  decorative?: boolean;
  className?: string;
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function Avatar({
  name,
  src,
  size = "md",
  decorative = false,
  className,
}: AvatarProps) {
  const { pixels, className: sizeClass } = sizes[size];
  const shape = cn("shrink-0 rounded-full", sizeClass, className);

  if (src) {
    return (
      <Image
        src={src}
        alt={decorative ? "" : name}
        width={pixels}
        height={pixels}
        className={cn("object-cover", shape)}
      />
    );
  }

  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        "inline-flex items-center justify-center bg-border-strong text-text-primary",
        shape,
      )}
    >
      {/* Two letters don't fit the smallest circle at a readable size. */}
      {size === "sm" ? getInitials(name).slice(0, 1) : getInitials(name)}
    </span>
  );
}

/** Avatar and name in a pill, as in the task panel's "Assigned to" row. */
export function AvatarChip({
  name,
  src,
}: Pick<AvatarProps, "name" | "src">) {
  return (
    <span className="type-sm inline-flex items-center gap-1.5 rounded-full bg-surface-2 py-[3px] pr-3 pl-[3px]">
      <Avatar name={name} src={src} decorative />
      {name}
    </span>
  );
}
