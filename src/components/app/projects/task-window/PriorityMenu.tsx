import { PriorityBadge } from "@/components/app/PriorityBadge";
import { ChevronDownIcon } from "@/components/ui/icons";
import { Menu } from "@/components/ui/Menu";
import { priorities, type Priority } from "@/data/dashboard";

export function PriorityMenu({
  priority,
  onChange,
}: {
  priority: Priority;
  onChange: (priority: Priority) => void;
}) {
  return (
    <div>
      <p aria-hidden className="type-sm text-text-secondary">
        Priority level
      </p>
      <Menu
        label={`Priority level, ${priority}`}
        items={priorities.map((id) => ({ id, label: id }))}
        selectedId={priority}
        onSelect={(id) => onChange(id as Priority)}
        buttonClassName="flex h-11 items-center rounded-full sm:h-9"
      >
        <PriorityBadge priority={priority}>
          <ChevronDownIcon className="size-4" />
        </PriorityBadge>
      </Menu>
    </div>
  );
}
