export interface Plan {
  name: string;
  text: string;
  /** Dollars per seat. Leave out when the price is agreed in person. */
  monthly?: number;
  /** Dollars per seat for a whole year. */
  yearly?: number;
  maxSeats?: number;
  action: string;
  /** Where the button goes. Sign up when left out. */
  href?: string;
  isRecommended?: boolean;
  features: string[];
}

export const MAX_SEATS = 50;

/* From design A. A year costs ten months, so two are free. */
export const plans: Plan[] = [
  {
    name: "Free",
    text: "For individuals and pairs turning their ideas into plans.",
    monthly: 0,
    yearly: 0,
    maxSeats: 2,
    action: "Start free",
    features: [
      "Up to 2 seats",
      "Light AI capacity",
      "Napkin, for turning rough ideas into plans",
      "AI task suggestions",
      "1 guest",
      "1 GB storage per seat",
    ],
  },
  {
    name: "Starter",
    text: "For small teams running projects and client work in one place.",
    monthly: 12,
    yearly: 120,
    maxSeats: 10,
    action: "Choose Starter",
    features: [
      "Up to 10 seats",
      "Standard AI capacity",
      "Team workload",
      "Client portals for up to 5 clients",
      "3 guests per seat",
      "5 GB storage per seat",
    ],
  },
  {
    name: "Pro",
    text: "For growing teams that want AI doing more of the work.",
    monthly: 20,
    yearly: 200,
    maxSeats: MAX_SEATS,
    action: "Get Pro",
    isRecommended: true,
    features: [
      "Everything in Starter",
      "Up to 50 seats",
      "3x the AI capacity of Starter",
      "Unlimited clients and guests",
      "50 GB storage per seat",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    text: "For organisations that need security, scale and a team that knows them.",
    action: "See it in action",
    href: "/#explore",
    features: [
      "Everything in Pro",
      "More than 50 seats",
      "AI capacity sized to you",
      "Custom storage",
      "SSO, audit logs and compliance",
      "A dedicated support contact",
    ],
  },
];
