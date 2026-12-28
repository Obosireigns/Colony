/* Small pieces of text for Team Pulse. */

/** "a Motion Designer", "an Illustrator" */
export function withArticle(role: string) {
  return `${/^[AEIOU]/.test(role) ? "an" : "a"} ${role}`;
}

export const quote = (title: string) => `“${title}”`;

/** "no open tasks", "1 open task", "4 open tasks" */
export function countOpen(count: number) {
  if (count === 0) return "no open tasks";
  return count === 1 ? "1 open task" : `${count} open tasks`;
}

/** "Felix", "Felix and Owen", "Felix, Owen and Elise" */
export function listNames(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
