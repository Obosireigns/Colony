/**
 * Marks where a swipe lands in a section that is several screens tall, one
 * stop per screen. Put it inside a relative section with sticky content.
 */
export function SwipeStops({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      aria-hidden
      data-stop
      className="pointer-events-none absolute inset-x-0 hidden h-svh stack:block deck:block"
      style={{ top: `${index * 100}svh` }}
    />
  ));
}
