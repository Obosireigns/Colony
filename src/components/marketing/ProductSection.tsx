import { ProductRecording } from "./recording/ProductRecording";

/** The product slides over the orb, with the ring showing around it. */
export function ProductSection() {
  return (
    /* The space on top keeps the video clear of the nav bar. Tall screens have
       room to spare, so there it lines up with the middle of the orb. */
    <section
      data-orb-section
      aria-label="The product"
      className="flex items-center justify-center px-4 py-16 deck:h-svh deck:pt-24 deck:pb-4 md:h-svh md:min-h-[560px] md:px-0 md:pt-24 md:pb-0 md:[@media(min-height:60rem)]:pt-[4svh]"
    >
      <ProductRecording />
    </section>
  );
}
