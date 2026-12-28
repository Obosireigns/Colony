/**
 * An id nothing else has. Not crypto.randomUUID: browsers only offer that on
 * https, so adding would fail when the site is opened over Wi-Fi to test it.
 */
export function newId() {
  const parts = crypto.getRandomValues(new Uint32Array(4));
  return Array.from(parts, (part) => part.toString(36)).join("-");
}
