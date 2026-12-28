import { useId } from "react";
import { ratings, type Rating } from "@/data/prospects";
import { cn } from "@/lib/cn";

/* The stars for how good a lead is: to look at on a card, and to choose from in
   the window. */

function Star({ isFull }: { isFull: boolean }) {
  return (
    <svg
      viewBox="1 1 18 18"
      strokeWidth={1.5}
      strokeLinejoin="round"
      aria-hidden
      className={cn(
        "size-5",
        isFull
          ? "fill-primary-400 stroke-primary-400"
          : "fill-none stroke-text-secondary",
      )}
    >
      <path d="M10 2l2.450 5.120 5.630.75-4.120 3.920 1.030 5.590L10 14.650l-4.990 2.730 1.030-5.590L1.920 7.870l5.630-.75z" />
    </svg>
  );
}

export function Stars({ rating }: { rating: Rating }) {
  return (
    <span className="flex shrink-0 gap-[3px]">
      {ratings.map((value) => (
        <Star key={value} isFull={value <= rating} />
      ))}
      <span className="sr-only">{rating} out of 5</span>
    </span>
  );
}

/** Five radio buttons that look like stars, so the arrow keys work too. */
export function RatingInput({
  label,
  rating,
  onChange,
}: {
  label: string;
  rating: Rating;
  onChange: (rating: Rating) => void;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="-ml-3 flex sm:-ml-1.5">
      {ratings.map((value) => (
        <label
          key={value}
          className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-md sm:h-9 sm:w-8 transition-colors duration-200 ease-out hover:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-primary-400"
        >
          <input
            type="radio"
            name={name}
            checked={value === rating}
            onChange={() => onChange(value)}
            className="sr-only"
          />
          <Star isFull={value <= rating} />
          <span className="sr-only">{value} out of 5</span>
        </label>
      ))}
    </div>
  );
}
