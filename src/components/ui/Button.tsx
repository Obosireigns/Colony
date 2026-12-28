import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant =
  | "solid"
  | "outline"
  | "danger"
  | "text"
  | "dark";
type ButtonSize = "md" | "sm";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-lg border transition-[color,background-color,border-color,scale] duration-200 ease-out motion-safe:not-disabled:active:scale-[0.96] not-disabled:active:duration-75 disabled:cursor-not-allowed " +
  /* Its arrow points the way: a little on hover, further when pressed. */
  "[&_[data-arrow]]:transition-[translate] [&_[data-arrow]]:duration-200 [&_[data-arrow]]:ease-out motion-safe:not-disabled:hover:[&_[data-arrow]]:translate-x-0.5 motion-safe:not-disabled:active:[&_[data-arrow]]:translate-x-2";

const variants: Record<ButtonVariant, string> = {
  solid:
    "border-transparent bg-primary-400 text-text-on-brand not-disabled:hover:bg-primary-300 not-disabled:active:bg-primary-500 disabled:bg-surface-3 disabled:text-text-disabled",
  outline:
    "border-border-default bg-surface-1 text-text-primary not-disabled:hover:bg-surface-2 not-disabled:active:bg-surface-3 disabled:text-text-disabled",
  /** For giving something up: cancel, clear, delete. */
  danger:
    "border-danger-400 text-danger-300 not-disabled:hover:bg-danger-500/15 not-disabled:active:bg-danger-500/25 disabled:border-border-default disabled:text-text-disabled",
  text: "border-transparent text-primary-400 not-disabled:hover:text-primary-300 not-disabled:active:text-primary-500 disabled:text-text-disabled",
  /** For use on amber. */
  dark: "border-transparent bg-text-on-brand text-text-primary not-disabled:hover:bg-surface-1 not-disabled:active:bg-surface-2 disabled:text-text-disabled",
};

const sizes: Record<ButtonSize, string> = {
  md: "type-button-secondary min-h-12 px-6 py-2",
  sm: "type-label-action min-h-[41px] px-5 py-1.5",
};

interface ButtonLook {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** For another control that has to look like a Button, e.g. one with a menu. */
export function buttonClasses(
  { variant = "solid", size = "md" }: ButtonLook,
  className?: string,
) {
  return cn(
    base,
    variants[variant],
    sizes[size],
    variant === "solid" && "font-semibold",
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & ButtonLook;

export function Button({
  variant,
  size,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size }, className)}
      {...props}
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonLook;

/** Looks like a Button, but goes to another page. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size }, className)} {...props} />
  );
}
