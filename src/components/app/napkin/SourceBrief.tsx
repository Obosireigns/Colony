import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";

/** The brief the plan is made from, on one line. */
export function SourceBrief({
  brief,
  onEdit,
}: {
  brief: string;
  onEdit: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-surface-1 p-4 sm:flex-row sm:items-center sm:gap-6 md:-mt-5 md:p-5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-md border border-surface-3 bg-surface-2 text-text-secondary">
          <AppIcon name="brief" />
        </span>
        <div className="min-w-0">
          <p className="type-sm text-text-secondary">Source brief</p>
          <p className="type-base truncate">{brief}</p>
        </div>
      </div>
      <Button variant="outline" onClick={onEdit}>
        <AppIcon name="edit" />
        Edit brief
      </Button>
    </div>
  );
}
