"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function ModalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open task</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        eyebrow="Colony website"
        title="Launch SEG 04 Email Sequence"
        badge={<Badge tone="danger">Blocked</Badge>}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Save task</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-1.5">
          <h3 className="type-sm text-text-secondary">Description</h3>
          <p className="type-base">
            Import the verified SEG 04 list into the sending tool, load the
            5-email sequence with correct delays, set send times, and activate
            the sequence.
          </p>
        </div>
      </Modal>
    </div>
  );
}
