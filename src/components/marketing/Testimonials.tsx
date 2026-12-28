import { Avatar } from "@/components/ui/Avatar";
import { testimonials } from "@/data/testimonials";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";

export function Testimonials() {
  return (
    <section data-orb-section data-orb-dim data-orb-free className="overflow-x-clip px-4 pt-28 pb-14 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <SectionHeading entrance="gather" strong="small teams work.">
          Made for the way
        </SectionHeading>
        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map(({ quote, name, role }, index) => (
            <li key={name}>
              <FadeIn delay={index * 0.08} className="h-full">
                <figure className="flex h-full flex-col justify-between gap-10 rounded-xl border border-border-default bg-surface-1 p-6">
                  <blockquote className="type-lg text-pretty">
                    “{quote}”
                  </blockquote>
                  <figcaption className="flex items-center gap-3 border-t border-border-default pt-5">
                    <Avatar name={name} decorative />
                    <span>
                      <span className="type-sm-semibold block">{name}</span>
                      <span className="type-xs block text-text-secondary">
                        {role}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
