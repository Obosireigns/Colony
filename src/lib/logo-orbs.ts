export const orbTones = ["primary", "secondary", "lavender"] as const;
export type OrbTone = (typeof orbTones)[number];

/** The logo's six orbs on a 40 x 40 grid. Used by the logo. */
export const logoOrbs: { x: number; y: number; r: number; tone: OrbTone }[] = [
  { x: 20, y: 21, r: 6.8, tone: "primary" },
  { x: 20, y: 6, r: 4.1, tone: "secondary" },
  { x: 5.7, y: 15.2, r: 4.1, tone: "primary" },
  { x: 34.3, y: 15.2, r: 4.1, tone: "primary" },
  { x: 10.8, y: 32.6, r: 4.1, tone: "secondary" },
  { x: 29.2, y: 32.6, r: 4.1, tone: "lavender" },
];
