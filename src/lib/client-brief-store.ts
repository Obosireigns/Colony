import type { Prospect } from "@/data/prospects";
import { createTabStore } from "./tab-store";

export interface ClientBrief {
  client: string;
  brief: string;
}

/** A client from the pipeline, on the way to Napkin. Napkin takes it out. */
export const clientBriefStore = createTabStore<ClientBrief>(
  "colony-client-brief",
  {
    read(stored) {
      const { client, brief } = (stored ?? {}) as Partial<ClientBrief>;
      return typeof client === "string" && typeof brief === "string"
        ? { client, brief }
        : null;
    },
  },
);

/** What Napkin gets to read about a prospect. */
export function briefFor({ name, need }: Prospect): ClientBrief {
  return { client: name, brief: `A project for ${name}.\n\n${need}` };
}
