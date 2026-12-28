/** Scrolls a row or a board sideways until this element is in its place. */
export function scrollSideways(element: Element, inline: "start" | "center") {
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({
    behavior: isStill ? "instant" : "smooth",
    block: "nearest",
    inline,
  });
}
