/** "1 prospect", "3 prospects" */
export function countProspects(count: number) {
  return `${count} ${count === 1 ? "prospect" : "prospects"}`;
}
