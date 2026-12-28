import { AppIcon, type AppIconName } from "@/components/app/icons";
import { cn } from "@/lib/cn";

const tones = {
  quiet:
    "bg-surface-3 text-text-secondary group-hover/row:bg-border-strong hover:text-text-primary",
  /** For what is next. */
  bright: "bg-border-strong text-text-primary",
  /** Only for what needs somebody now. */
  danger: "bg-danger-500/20 text-danger-300",
};

/**
 * A round symbol that spreads out to show its words while the mouse is on it.
 * Screen readers always get the words. In a "group/row" with something to focus,
 * the keyboard opens it too, where the row is wide enough for all of them.
 */
export function SymbolTag({
  icon,
  label,
  tone = "quiet",
}: {
  icon: AppIconName;
  label: string;
  tone?: keyof typeof tones;
}) {
  return (
    <span
      className={cn(
        "group/tag type-label-action inline-flex h-7.5 shrink-0 items-center rounded-full whitespace-nowrap transition-colors duration-200 ease-out",
        tones[tone],
      )}
    >
      <span className="flex size-7.5 shrink-0 items-center justify-center">
        <AppIcon name={icon} className="size-4.5" />
      </span>
      {/* A grid column can animate from 0 to the width of the words. */}
      <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-250 ease-out group-hover/tag:grid-cols-[1fr] group-hover/tag:opacity-100 motion-reduce:transition-none @4xl:group-has-focus-visible/row:grid-cols-[1fr] @4xl:group-has-focus-visible/row:opacity-100">
        <span className="min-w-0 overflow-hidden">
          <span className="pr-3">{label}</span>
        </span>
      </span>
    </span>
  );
}
