"use client";

import { useSyncExternalStore } from "react";
import {
  prospects as sample,
  ratings,
  sources,
  stages,
  usualNextStep,
  type Prospect,
  type Stage,
} from "@/data/prospects";
import { findMember } from "@/data/team";
import { placeItem, type Place } from "./board-places";
import { newId } from "./new-id";
import { hasWorkspace, workspaceScope } from "./account-store";
import { createTabStore } from "./tab-store";

export const NOTE_LENGTH = 500;
export const NAME_LENGTH = 80;
export const NEED_LENGTH = 300;

/** The start of the id of a prospect that was added in the app. */
const ADDED = "added-";

/** What the form for a new prospect asks. */
export type NewProspect = Pick<
  Prospect,
  "name" | "need" | "source" | "assigneeId" | "rating"
>;

/** What the user can change. The rest of a sample prospect always comes from
    the sample. */
type Changes = Pick<Prospect, "status" | "rating" | "assigneeId" | "note">;

/* The prospects as the user left them. Of the sample, only what can change is
   stored. */
const store = createTabStore<Prospect[]>("colony-pipeline-v1", {
  scope: workspaceScope,
  isKept: hasWorkspace,
  read: withSample,
  write: (prospects) =>
    prospects.map(({ id, status, rating, assigneeId, note, ...rest }) => ({
      id,
      status,
      rating,
      assigneeId,
      note,
      ...(id.startsWith(ADDED) && {
        name: rest.name,
        need: rest.need,
        source: rest.source,
      }),
    })),
});

/**
 * The prospects in the order of the board. Undefined means "not known yet": on
 * the server and for the first moment in the browser.
 */
export function useProspects(): Prospect[] | undefined {
  return useSyncExternalStore(store.subscribe, getProspects, () => undefined);
}

/** Whether the pipeline is different from the sample. */
export function useIsPipelineChanged() {
  return useSyncExternalStore(
    store.subscribe,
    () => store.get() !== null,
    () => false,
  );
}

export function moveProspect(id: string, place: Place<Stage>) {
  store.set(placeItem(getProspects(), id, place));
}

/** A new stage puts the prospect at the top of that column. */
export function changeProspect(
  id: string,
  { status, ...changes }: Partial<Changes>,
) {
  const changed = getProspects().map((prospect) =>
    prospect.id === id ? { ...prospect, ...changes } : prospect,
  );
  store.set(status ? placeItem(changed, id, { status, index: 0 }) : changed);
}

/** A new prospect starts at the top of the first stage. Gives back its id. */
export function addProspect(prospect: NewProspect) {
  const id = `${ADDED}${newId()}`;
  const added = makeProspect(id, {
    ...prospect,
    status: stages[0],
    note: "",
  });
  store.set(
    placeItem([...getProspects(), added], id, { status: stages[0], index: 0 }),
  );
  return id;
}

/** The next step in the sample only fits the stage it was written for. */
export function nextStepOf({ id, status, nextStep }: Prospect) {
  const original = sample.find((prospect) => prospect.id === id);
  return original?.status === status ? nextStep : usualNextStep[status];
}

export function resetPipeline() {
  store.set(null);
}

function getProspects() {
  return store.get() ?? sample;
}

/**
 * Puts the stored changes and the sample together. Stored data can be old, cut
 * off or changed by hand. Unless every sample prospect is there once and all of
 * it is right, the answer is null.
 */
function withSample(stored: unknown): Prospect[] | null {
  if (!Array.isArray(stored)) return null;
  const found = new Map<string, Prospect>();
  for (const item of stored) {
    if (isAdded(item)) {
      const { id, ...rest } = item;
      found.set(id, makeProspect(id, rest));
      continue;
    }
    const original = sample.find(({ id }) => id === item?.id);
    if (!original || !areChanges(item)) return null;
    const { status, rating, assigneeId, note } = item;
    found.set(original.id, { ...original, status, rating, assigneeId, note });
  }
  return found.size === stored.length && sample.every(({ id }) => found.has(id))
    ? [...found.values()]
    : null;
}

function makeProspect(id: string, prospect: NewProspect & Changes): Prospect {
  const { name, need, source, status, rating, assigneeId, note } = prospect;
  return {
    id,
    name,
    need,
    source,
    status,
    rating,
    assigneeId,
    note,
    nextStep: usualNextStep[status],
  };
}

function isAdded(item: unknown): item is NewProspect & Changes & { id: string } {
  const { id, name, need, source } = (item ?? {}) as Record<string, unknown>;
  return (
    typeof id === "string" &&
    id.startsWith(ADDED) &&
    typeof name === "string" &&
    name.trim() !== "" &&
    name.length <= NAME_LENGTH &&
    typeof need === "string" &&
    need.length <= NEED_LENGTH &&
    (sources as readonly unknown[]).includes(source) &&
    areChanges(item as Record<keyof Changes, unknown>)
  );
}

function areChanges(item: Record<keyof Changes, unknown>): item is Changes {
  const { status, rating, assigneeId, note } = item;
  return (
    (stages as readonly unknown[]).includes(status) &&
    (ratings as readonly unknown[]).includes(rating) &&
    (assigneeId === null ||
      (typeof assigneeId === "string" && findMember(assigneeId) !== undefined)) &&
    typeof note === "string" &&
    note.length <= NOTE_LENGTH
  );
}
