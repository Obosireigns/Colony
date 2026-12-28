/** Wide and tall enough for the pinned card sections, with motion turned on.
    The stack: variant in globals.css uses the same condition. */
export const STACK_QUERY =
  "(min-width: 48rem) and (min-height: 35rem) and (prefers-reduced-motion: no-preference)";

/** The same sections on a phone. Matches the deck: variant in globals.css. */
export const DECK_QUERY =
  "(max-width: 47.99rem) and (min-height: 38rem) and (orientation: portrait) and (prefers-reduced-motion: no-preference)";

/** Everywhere the sections are pinned. */
export const PINNED_QUERY = `${STACK_QUERY}, ${DECK_QUERY}`;
