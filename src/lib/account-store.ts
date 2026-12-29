import type { Workspace } from "@/data/dashboard";
import { newId } from "./new-id";
import { hashPassword, newSalt } from "./password";
import { createTabStore } from "./tab-store";

/* The accounts made in this browser, and who is signed in. There is no server
   for them, so an account only exists in the browser it was made in. Of a
   password only a scrambled form is kept, see password.ts. */

export const PERSON_LENGTH = 40;
export const EMAIL_LENGTH = 100;
export const WORKSPACE_LENGTH = 40;
/** The most workspaces of one account, because of the size of their logos. */
const MOST = 5;

export interface Account {
  id: string;
  name: string;
  /** In lower case. */
  email: string;
  salt: string;
  hash: string;
  /** The newest first. */
  workspaces: Workspace[];
}

interface Accounts {
  list: Account[];
  signedInId: string | null;
}

const isText = (value: unknown, most: number): value is string =>
  typeof value === "string" && value.trim() !== "" && value.length <= most;

function isWorkspace(value: Workspace | undefined) {
  const { id, name, logo } = value ?? {};
  return (
    isText(id, 100) &&
    isText(name, WORKSPACE_LENGTH) &&
    (logo === undefined ||
      (typeof logo === "string" && logo.startsWith("data:image/")))
  );
}

function isAccount(value: Account | undefined) {
  const { id, name, email, salt, hash, workspaces } = value ?? {};
  return (
    isText(id, 100) &&
    isText(name, PERSON_LENGTH) &&
    isText(email, EMAIL_LENGTH) &&
    isText(salt, 200) &&
    isText(hash, 200) &&
    Array.isArray(workspaces) &&
    workspaces.every(isWorkspace)
  );
}

const store = createTabStore<Accounts>("colony-accounts", {
  isKept: () => true,
  read(stored) {
    const { list, signedInId } = (stored ?? {}) as Partial<Accounts>;
    return Array.isArray(list) &&
      list.every(isAccount) &&
      (signedInId === null || typeof signedInId === "string")
      ? { list, signedInId }
      : null;
  },
});

/** The id of the workspace that is open in this browser tab. */
const openStore = createTabStore<string>("colony-workspace", {
  read: (stored) => (typeof stored === "string" ? stored : null),
});

const getAccounts = () => store.get() ?? { list: [], signedInId: null };
const cleanEmail = (email: string) => email.trim().toLowerCase();

const findByEmail = (email: string) =>
  getAccounts().list.find((item) => item.email === cleanEmail(email));

/** Who is signed in, or null. */
export function getAccount(): Account | null {
  const { list, signedInId } = getAccounts();
  return list.find(({ id }) => id === signedInId) ?? null;
}

/** Makes an account and signs in. False when the email already has one. */
export async function signUp(name: string, email: string, password: string) {
  if (findByEmail(email)) return false;
  const salt = newSalt();
  const account: Account = {
    id: newId(),
    name,
    email: cleanEmail(email),
    salt,
    hash: await hashPassword(password, salt),
    workspaces: [],
  };
  store.set({ list: [...getAccounts().list, account], signedInId: account.id });
  openStore.set(null);
  return true;
}

export async function signIn(
  email: string,
  password: string,
): Promise<"done" | "no-account" | "wrong-password"> {
  const account = findByEmail(email);
  if (!account) return "no-account";
  if (account.id === defaultAccount.id) return "wrong-password";
  if ((await hashPassword(password, account.salt)) !== account.hash) {
    return "wrong-password";
  }
  store.set({ ...getAccounts(), signedInId: account.id });
  openStore.set(null);
  return "done";
}

/** For who only wants to look around. No password opens it: "-" is no hash. */
const defaultAccount: Account = {
  id: "default",
  name: "Nadia Adair",
  email: "nadia@example.com",
  salt: "-",
  hash: "-",
  workspaces: [
    { id: "lantern-house", name: "Lantern House" },
    { id: "personal", name: "Personal Workspace" },
  ],
};

/** Signs in to the default account, with whatever was done there before. */
export function signInAsDefault() {
  const { list } = getAccounts();
  const isThere = list.some(({ id }) => id === defaultAccount.id);
  store.set({
    list: isThere ? list : [...list, defaultAccount],
    signedInId: defaultAccount.id,
  });
  openStore.set(null);
}

export function signOut() {
  store.set({ ...getAccounts(), signedInId: null });
  openStore.set(null);
}

/** Makes a workspace for whoever is signed in, and opens it. */
export function addWorkspace(name: string, logo?: string) {
  const { list, signedInId } = getAccounts();
  const added: Workspace = { id: newId(), name, logo };
  store.set({
    signedInId,
    list: list.map((item) =>
      item.id === signedInId
        ? { ...item, workspaces: [added, ...item.workspaces].slice(0, MOST) }
        : item,
    ),
  });
  openStore.set(added.id);
}

export function openWorkspace(id: string) {
  openStore.set(id);
}

/** The open workspace, or the newest one. Null when there is none yet. */
export function getWorkspace(): Workspace | null {
  const workspaces = getAccount()?.workspaces ?? [];
  const id = openStore.get();
  return workspaces.find((item) => item.id === id) ?? workspaces[0] ?? null;
}

/** Added to the name of what a workspace keeps, so each has its own. */
export function workspaceScope() {
  const workspace = getWorkspace();
  return workspace ? `:${workspace.id}` : "";
}

/** What happens in a workspace is still there on the next visit. */
export const hasWorkspace = () => getWorkspace() !== null;

export function subscribeToAccount(listener: () => void) {
  const stops = [store.subscribe(listener), openStore.subscribe(listener)];
  return () => stops.forEach((stop) => stop());
}

/* The pages of the app stay in memory after they are left. Once one was open,
   changing the account or the workspace needs a fresh load. */
let isAppOpened = false;
export const markAppOpened = () => {
  isAppOpened = true;
};
export const wasAppOpened = () => isAppOpened;
