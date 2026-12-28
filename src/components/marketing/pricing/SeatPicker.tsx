import { MinusIcon, PlusIcon } from "@/components/ui/icons";

interface SeatPickerProps {
  seats: number;
  max: number;
  onChange: (seats: number) => void;
}

const button =
  "flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ease-out hover:bg-surface-2 aria-disabled:cursor-not-allowed aria-disabled:text-text-disabled aria-disabled:hover:bg-transparent";

export function SeatPicker({ seats, max, onChange }: SeatPickerProps) {
  const change = (next: number) => {
    if (next >= 1 && next <= max) onChange(next);
  };

  return (
    <div role="group" aria-label="Seats" className="flex items-center gap-3">
      <span className="type-sm text-text-secondary">Seats</span>
      <div className="flex items-center rounded-full border border-border-strong bg-surface-1">
        {/* Not "disabled", so the keyboard keeps its place at the limit. */}
        <button
          type="button"
          aria-label="Remove a seat"
          aria-disabled={seats === 1}
          onClick={() => change(seats - 1)}
          className={button}
        >
          <MinusIcon className="size-4" />
        </button>
        <span aria-live="polite" className="type-base-semibold w-8 text-center">
          {seats}
        </span>
        <button
          type="button"
          aria-label="Add a seat"
          aria-disabled={seats === max}
          onClick={() => change(seats + 1)}
          className={button}
        >
          <PlusIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
