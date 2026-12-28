/** The user's own answers, next to the plan that was made from them. */
export function PlanFacts({
  facts,
}: {
  facts: { label: string; value: string }[];
}) {
  return (
    <dl
      aria-label="Your answers"
      className="type-sm flex flex-wrap gap-x-6 max-md:gap-y-1 md:-my-1.5"
    >
      {facts.map(({ label, value }) => (
        <div key={label} className="flex min-w-0 gap-1.5">
          <dt className="shrink-0 text-text-secondary">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
