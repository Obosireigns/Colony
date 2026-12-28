"use client";

import { useState } from "react";
import { resetPipeline, useIsPipelineChanged } from "@/lib/prospect-store";

/** A quiet button beside the title that undoes every change. */
export function UndoChanges() {
  const isChanged = useIsPipelineChanged();
  const [isReset, setIsReset] = useState(false);

  function reset() {
    resetPipeline();
    setIsReset(true);
    /* This button is about to go, and focus would go with it. */
    document.getElementById("main")?.focus({ preventScroll: true });
  }

  return (
    <>
      {isChanged && (
        <button
          type="button"
          onClick={reset}
          className="type-sm relative cursor-pointer rounded-sm whitespace-nowrap text-text-secondary underline decoration-text-tertiary underline-offset-4 transition-colors duration-200 ease-out after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-text-primary"
        >
          Undo all changes
        </button>
      )}
      <span role="status" className="sr-only">
        {isReset && !isChanged && "The pipeline is back as it was."}
      </span>
    </>
  );
}
