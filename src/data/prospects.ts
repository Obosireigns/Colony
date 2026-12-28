/* The sales pipeline. Every company and person here is made up. The first six
   are the same clients as on the website (src/data/demo.ts). */

/** The columns of the board and the buttons above it, in this order. */
export const stages = [
  "New Lead",
  "Contacted",
  "Follow-Up",
  "Responded",
  "Discovery",
  "Proposal Sent",
  "Negotiation",
  "Won",
] as const;
export type Stage = (typeof stages)[number];

/** Where a prospect came from. */
export const sources = ["Referral", "Website", "Event", "Email"] as const;
export type Source = (typeof sources)[number];

export type Rating = 1 | 2 | 3 | 4 | 5;
export const ratings: readonly Rating[] = [1, 2, 3, 4, 5];

export interface Prospect {
  id: string;
  name: string;
  status: Stage;
  source: Source;
  rating: Rating;
  assigneeId: string | null;
  /** Unknown for a prospect that was added in the app. */
  contact?: { name: string; role: string; email: string };
  need: string;
  /** What to do next, as long as the prospect is in the stage given here. */
  nextStep: string;
  /** What the team wrote down. */
  note: string;
}

/** What to do next after a prospect has moved to another stage. */
export const usualNextStep: Record<Stage, string> = {
  "New Lead": "Send a first email to introduce the studio.",
  Contacted: "Give them a few days, then follow up.",
  "Follow-Up": "Check in once more and offer a short call.",
  Responded: "Answer their questions and plan a call.",
  Discovery: "Hold the discovery call and agree on the goals.",
  "Proposal Sent": "Go through the proposal together.",
  Negotiation: "Agree on the price and the start date.",
  Won: "Plan the kickoff with the team.",
};

export const prospects: Prospect[] = [
  {
    id: "oak-ember",
    name: "Oak & Ember",
    status: "New Lead",
    source: "Website",
    rating: 3,
    assigneeId: "marcus",
    contact: { name: "Tilda Marsh", role: "Owner", email: "tilda@example.com" },
    need: "A brand refresh for a small furniture workshop: logo, colours and labels.",
    nextStep: "Send a first email with two similar projects.",
    note: "",
  },
  {
    id: "pine-salt",
    name: "Pine & Salt",
    status: "New Lead",
    source: "Referral",
    rating: 4,
    assigneeId: "rohan",
    contact: { name: "Emeka Dunne", role: "Head chef", email: "emeka@example.com" },
    need: "Menu design for a seaside restaurant, printed and online.",
    nextStep: "Ask for the current menu and the opening date.",
    note: "",
  },
  {
    id: "rose-apothecary",
    name: "Rose Apothecary",
    status: "Proposal Sent",
    source: "Referral",
    rating: 5,
    assigneeId: "marcus",
    contact: { name: "Nora Whitlow", role: "Co-owner", email: "nora@example.com" },
    need: "An online shop for skincare and gifts, with about 60 products.",
    nextStep: "Call to go through the proposal page by page.",
    note: "Wants to open the shop in spring.",
  },
  {
    id: "fieldwork-studio",
    name: "Fieldwork Studio",
    status: "Won",
    source: "Website",
    rating: 5,
    assigneeId: "nadia",
    contact: { name: "Ravi Sorel", role: "Founder", email: "ravi@example.com" },
    need: "A new website with five pages and a contact form, live in six weeks.",
    nextStep: "Review the project milestones together.",
    note: "",
  },
  {
    id: "form-field",
    name: "Form & Field",
    status: "Won",
    source: "Event",
    rating: 4,
    assigneeId: "rohan",
    contact: { name: "Lucia Brandt", role: "Marketing lead", email: "lucia@example.com" },
    need: "A launch campaign for a new line of garden tools.",
    nextStep: "Share the campaign calendar.",
    note: "",
  },
  {
    id: "boreal",
    name: "Boreal",
    status: "Won",
    source: "Referral",
    rating: 4,
    assigneeId: "marcus",
    contact: { name: "Anders Holt", role: "Operations manager", email: "anders@example.com" },
    need: "A clear onboarding for new clients: welcome pack, forms and emails.",
    nextStep: "Collect their current forms.",
    note: "",
  },
  {
    id: "quillfeather-press",
    name: "Quillfeather Press",
    status: "New Lead",
    source: "Event",
    rating: 2,
    assigneeId: null,
    contact: { name: "Iris Calloway", role: "Publisher", email: "iris@example.com" },
    need: "Covers for a series of six pocket books.",
    nextStep: "Choose who writes the first email.",
    note: "",
  },
  {
    id: "northgate-orchard",
    name: "The Northgate Community Orchard and Cider Barn",
    status: "New Lead",
    source: "Website",
    rating: 3,
    assigneeId: "elise",
    contact: { name: "Wilf Okonjo", role: "Volunteer lead", email: "wilf@example.com" },
    need: "Signs and a simple map for visitors.",
    nextStep: "Ask how many signs they need, and by when.",
    note: "",
  },
  {
    id: "copperline-cycles",
    name: "Copperline Cycles",
    status: "Contacted",
    source: "Email",
    rating: 3,
    assigneeId: "rohan",
    contact: { name: "Jonah Petrie", role: "Shop manager", email: "jonah@example.com" },
    need: "A booking page for bike repairs.",
    nextStep: "Wait for a reply until Friday, then follow up.",
    note: "",
  },
  {
    id: "saltmarsh-swim",
    name: "Saltmarsh Swim Club",
    status: "Contacted",
    source: "Referral",
    rating: 2,
    assigneeId: "marcus",
    contact: { name: "Bea Lindgren", role: "Club secretary", email: "bea@example.com" },
    need: "A new logo and swim caps for the junior team.",
    nextStep: "Send examples of other club logos.",
    note: "",
  },
  {
    id: "bramble-yard",
    name: "Bramble Yard Nursery",
    status: "Contacted",
    source: "Website",
    rating: 4,
    assigneeId: "elise",
    contact: { name: "Hugo Amadi", role: "Owner", email: "hugo@example.com" },
    need: "Plant guides and a monthly newsletter.",
    nextStep: "Share two sample newsletters.",
    note: "",
  },
  {
    id: "harrow-ceramics",
    name: "Harrow Lane Ceramics",
    status: "Follow-Up",
    source: "Event",
    rating: 3,
    assigneeId: "rohan",
    contact: { name: "Mina Farrow", role: "Maker", email: "mina@example.com" },
    need: "Product photos and a small online catalogue.",
    nextStep: "Offer a 20-minute call next week.",
    note: "",
  },
  {
    id: "old-ferry",
    name: "Old Ferry Bakehouse",
    status: "Follow-Up",
    source: "Email",
    rating: 1,
    assigneeId: "marcus",
    contact: { name: "Pascal Reeve", role: "Owner", email: "pascal@example.com" },
    need: "New packaging for bread and pastries.",
    nextStep: "Send one last reminder.",
    note: "",
  },
  {
    id: "little-gantry",
    name: "Little Gantry Theatre",
    status: "Responded",
    source: "Website",
    rating: 4,
    assigneeId: "elise",
    contact: { name: "Odette Kwan", role: "Producer", email: "odette@example.com" },
    need: "Posters and a programme for the spring season.",
    nextStep: "Answer their question about printing.",
    note: "",
  },
  {
    id: "night-heron",
    name: "Night Heron Tea",
    status: "Responded",
    source: "Referral",
    rating: 5,
    assigneeId: "nadia",
    contact: { name: "Sana Verhoeven", role: "Founder", email: "sana@example.com" },
    need: "A full brand and website for a new tea company.",
    nextStep: "Plan a discovery call with the founder.",
    note: "",
  },
  {
    id: "tidewrack-kayaks",
    name: "Tidewrack Kayaks",
    status: "Proposal Sent",
    source: "Event",
    rating: 3,
    assigneeId: "rohan",
    contact: { name: "Callum Ferro", role: "Tour guide", email: "callum@example.com" },
    need: "A website where visitors can book guided tours.",
    nextStep: "Ask if they have questions about the proposal.",
    note: "",
  },
  {
    id: "marrow-moss",
    name: "Marrow & Moss",
    status: "Negotiation",
    source: "Referral",
    rating: 4,
    assigneeId: "nadia",
    contact: { name: "Greta Osei", role: "Managing partner", email: "greta@example.com" },
    need: "Interior signs and a brand guide for three garden cafés.",
    nextStep: "Agree on two payments instead of one.",
    note: "",
  },
];
