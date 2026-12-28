import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Menu } from "@/components/ui/Menu";
import type { ProjectTask } from "@/data/projects";
import { members } from "@/data/team";

const NOBODY = "nobody";

/** Chooses who does a task. Napkin and the task window share it. */
export function AssignMenu({
  task,
  assigneeId,
  onAssign,
  buttonId,
  buttonClassName,
  children,
}: {
  task: Pick<ProjectTask, "title" | "role">;
  assigneeId: string | null;
  onAssign: (memberId: string | null) => void;
  buttonId?: string;
  buttonClassName?: string;
  /** What the button shows. */
  children: ReactNode;
}) {
  /* The people with the right role first, then everybody else. */
  const people = [
    ...members.filter(({ role }) => role === task.role),
    ...members.filter(({ role }) => role !== task.role),
  ].map(({ id, name, role }) => ({
    id,
    label: name,
    note: role,
    icon: <Avatar name={name} decorative />,
  }));

  return (
    <Menu
      buttonId={buttonId}
      label={`${assigneeId ? "Reassign" : "Assign member to"} ${task.title}`}
      items={
        assigneeId
          ? [...people, { id: NOBODY, label: "Leave unassigned" }]
          : people
      }
      selectedId={assigneeId}
      onSelect={(id) => onAssign(id === NOBODY ? null : id)}
      buttonClassName={buttonClassName}
    >
      {children}
    </Menu>
  );
}
