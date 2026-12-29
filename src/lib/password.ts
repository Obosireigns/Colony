/* A password is never kept itself. This turns it into a code that can't be
   turned back (PBKDF2), slowly on purpose, so guessing takes very long. The
   same password with the same salt always gives the same code. */

const ROUNDS = 600_000;

const toText = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const toBytes = (text: string) =>
  Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

/** Something random for each account, so equal passwords get other codes. */
export const newSalt = () => toText(crypto.getRandomValues(new Uint8Array(16)));

/** Only works on https and localhost, where browsers offer crypto.subtle. */
export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: toBytes(salt), iterations: ROUNDS },
    key,
    256,
  );
  return toText(new Uint8Array(bits));
}
