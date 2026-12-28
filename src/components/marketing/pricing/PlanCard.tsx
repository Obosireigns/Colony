import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import type { Plan } from "@/data/pricing";
import { cn } from "@/lib/cn";

interface PlanCardProps {
  plan: Plan;
  seats: number;
  isAnnual: boolean;
}

/** 10 stays $10, and 16.666 becomes $16.67. */
function formatPrice(dollars: number) {
  return `$${Number.isInteger(dollars) ? dollars : dollars.toFixed(2)}`;
}

function describeTotal({ plan, seats, isAnnual }: PlanCardProps) {
  const { monthly, yearly, maxSeats } = plan;
  if (monthly === undefined || yearly === undefined) return "Agreed with you";
  if (maxSeats && seats > maxSeats) return `Too small for ${seats} seats`;
  if (monthly === 0) return "No credit card needed";
  const total = (isAnnual ? yearly : monthly) * seats;
  const people = seats === 1 ? "1 seat" : `${seats} seats`;
  return `${people}: $${total.toLocaleString("en-US")} a ${isAnnual ? "year" : "month"}`;
}

export function PlanCard(props: PlanCardProps) {
  const { plan, seats, isAnnual } = props;
  const { name, text, monthly, yearly = 0, maxSeats, isRecommended } = plan;
  const isTooSmall = maxSeats !== undefined && seats > maxSeats;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-xl border bg-surface-1 p-6",
        isRecommended
          ? "border-primary-400"
          : "border-border-default",
      )}
    >
      {isRecommended && (
        <p className="type-xs-semibold absolute -top-3.5 left-6 rounded-full bg-primary-400 px-3 py-1 text-text-on-brand">
          Recommended
        </p>
      )}
      <h3 className="type-xl">{name}</h3>
      <p className="type-sm mt-1 text-text-secondary lg:min-h-16">
        {text}
      </p>
      <p
        className={cn(
          "mt-6 flex h-11 items-baseline gap-2",
          isTooSmall && "text-text-secondary",
        )}
      >
        <span className="text-[2.5rem] leading-none font-semibold tracking-[-0.03em]">
          {monthly === undefined
            ? "Custom"
            : formatPrice(isAnnual ? yearly / 12 : monthly)}
        </span>
        {monthly !== undefined && (
          <span className="type-sm text-text-secondary">
            {monthly === 0 ? "a month" : "per seat/month"}
          </span>
        )}
      </p>
      <p className="type-sm mt-3">{describeTotal(props)}</p>
      {isTooSmall ? (
        <p className="type-sm mt-6 flex h-12 items-center justify-center rounded-lg bg-surface-2 text-text-secondary">
          Up to {maxSeats} seats
        </p>
      ) : (
        <ButtonLink
          href={plan.href ?? "/signup"}
          variant={isRecommended ? "solid" : "outline"}
          className="mt-6"
        >
          {plan.action}
        </ButtonLink>
      )}
      <ul className="mt-6 flex flex-col gap-3 border-t border-border-default pt-6">
        {plan.features.map((feature) => (
          <li key={feature} className="type-sm flex gap-2.5">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary-400" />
            {feature}
          </li>
        ))}
      </ul>
    </article>
  );
}
