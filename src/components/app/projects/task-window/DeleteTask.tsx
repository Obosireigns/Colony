import { useState } from "react";
import { AppIcon } from "@/components/app/icons";
import { Button } from "@/components/ui/Button";

/** Asks once more before it deletes. */
export function DeleteTask({ onDelete }: { onDelete: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  const [isInUse, setIsInUse] = useState(false);

  if (!isAsking) {
    return (
      <div>
        <Button
          variant="danger"
          size="sm"
          autoFocus={isInUse}
          onClick={() => {
            setIsInUse(true);
            setIsAsking(true);
          }}
          className="max-sm:min-h-11"
        >
          <AppIcon name="trash" className="size-5" />
          Delete task
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="type-base">Delete this task? You can’t undo this.</p>
      <div className="flex gap-3">
        <Button
          variant="outline"
          size="sm"
          autoFocus
          onClick={() => setIsAsking(false)}
          className="max-sm:min-h-11"
        >
          Keep it
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={onDelete}
          className="max-sm:min-h-11"
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
