"use client";

import { useState } from "react";
import { Toggle } from "@/components/ui/Toggle";

export function ToggleDemo() {
  const [reminders, setReminders] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <div className="type-base flex flex-wrap items-center gap-x-8 gap-y-3">
      <span className="flex items-center gap-2">
        <Toggle
          checked={reminders}
          onChange={setReminders}
          label="Task reminders"
        />
        Task reminders
      </span>
      <span className="flex items-center gap-2">
        <Toggle checked={digest} onChange={setDigest} label="Weekly digest" />
        Weekly digest
      </span>
      <span className="flex items-center gap-2 text-text-disabled">
        <Toggle checked onChange={() => {}} label="Disabled example" disabled />
        Disabled
      </span>
    </div>
  );
}
