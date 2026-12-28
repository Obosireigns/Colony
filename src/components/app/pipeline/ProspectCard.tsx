import { memo } from "react";
import { CardButton } from "@/components/app/board/CardButton";
import { Assignee } from "@/components/app/projects/task-parts";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Prospect } from "@/data/prospects";
import { findMember } from "@/data/team";
import { nextStepOf } from "@/lib/prospect-store";
import { Stars } from "./Rating";

/** "Oak & Ember" gives OE. A small word at the start doesn't count. */
function initialsOf(name: string) {
  const words = name.replace(/^The /, "").match(/[\p{L}\d]+/gu) ?? [];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return ((words[0]?.[0] ?? "") + last).toUpperCase();
}

/**
 * A prospect on the board. It only draws: the list item around it can be moved.
 * Without onOpen it is a picture of the card, for while it is dragged.
 */
export const ProspectCard = memo(function ProspectCard({
  prospect,
  onOpen,
  describedBy,
  isArriving = false,
}: {
  prospect: Prospect;
  onOpen?: (id: string) => void;
  /** The id of the text that explains how to move it. */
  describedBy?: string;
  /** It was moved in its window, and settles into its new stage. */
  isArriving?: boolean;
}) {
  const { id, name, source, rating, assigneeId } = prospect;
  const member = findMember(assigneeId);

  return (
    <Card data-arriving={isArriving || undefined}>
      <div className="flex min-h-10 items-center gap-3">
        <span
          aria-hidden
          className="type-base-semibold flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2"
        >
          {initialsOf(name)}
        </span>
        <h3 className="type-link-base flex min-w-0 flex-1">
          {onOpen ? (
            <CardButton
              data-prospect={id}
              aria-describedby={describedBy}
              onClick={() => onOpen(id)}
            >
              <ShortName name={name} />
            </CardButton>
          ) : (
            <ShortName name={name} />
          )}
        </h3>
        <SourceBadge source={source} className="max-2xl:hidden" />
      </div>
      <div className="mt-3.5 flex min-h-6 items-center justify-between gap-3">
        <span className="type-sm text-text-secondary">Lead quality</span>
        <Stars rating={rating} />
      </div>
      <p className="type-sm mt-2.5 line-clamp-2">
        <span className="text-text-secondary">Next: </span>
        {nextStepOf(prospect)}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-surface-3 pt-3">
        {member ? (
          <span className="flex min-w-0 items-center gap-1.5">
            <Avatar name={member.name} size="sm" decorative />
            <span className="type-base truncate">
              {member.name.split(" ")[0]}
            </span>
            <span className="type-xs text-text-secondary">(Assignee)</span>
          </span>
        ) : (
          <Assignee memberId={null} />
        )}
        {/* Only the widest columns have room for it beside the name. */}
        <SourceBadge source={source} className="2xl:hidden" />
      </div>
    </Card>
  );
});

/** Two lines at most. A screen reader and the window have all of it. */
function ShortName({ name }: Pick<Prospect, "name">) {
  return <span className="line-clamp-2 min-w-0 break-words">{name}</span>;
}

export function SourceBadge({
  source,
  className,
}: Pick<Prospect, "source"> & { className?: string }) {
  return (
    <Badge tone="neutral" className={className}>
      <span>
        <span className="sr-only">Source: </span>
        {source}
      </span>
    </Badge>
  );
}
