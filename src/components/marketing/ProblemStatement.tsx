import { Entrance, Words } from "./Entrance";

export function ProblemStatement() {
  return (
    <section
      data-orb-section
      data-orb-dim
      className="flex min-h-svh items-center justify-center px-6 pt-[4svh] text-center"
    >
      <Entrance
        name="words"
        className="flex flex-col items-center gap-8 md:gap-10"
      >
        <h2 className="text-balance text-[clamp(2.5rem,4.4vw,5.25rem)] leading-[1.12] font-regular tracking-[-0.045em]">
          <Words>Everyone is already a</Words>
          <span className="font-bold md:tracking-[-0.02em]">
            <Words start={5}>project manager.</Words>
          </span>
        </h2>
        <p className="max-w-[50rem] text-xl font-regular tracking-[-0.02em] text-balance text-text-secondary md:text-3xl md:leading-[1.4]">
          <Words start={7}>
            Your conversations in Slack, your inbox in Gmail, your time in Google
            Calendar.
          </Words>
          <span className="block text-text-primary">
            <Words start={20}>Your work, together in Colony.</Words>
          </span>
        </p>
      </Entrance>
    </section>
  );
}
