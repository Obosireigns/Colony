import type { Project, ProjectTask } from "@/data/projects";
import type { Prospect } from "@/data/prospects";
import { currentUserId, findMember, members, type Member } from "@/data/team";
import { byUrgency } from "./my-day";

/* What the search in the top bar finds. */

export type SearchGroup =
  | { kind: "tasks"; items: ProjectTask[] }
  | { kind: "projects"; items: Project[] }
  | { kind: "people"; items: Member[] }
  | { kind: "clients"; items: Prospect[] };

/** Lower case, no accents, and one space before every word. */
const toWords = (text: string) =>
  ` ${text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()}`;

/**
 * How well something fits, from 0 to 4, or -1 when it doesn't. Every word that
 * was typed has to be the start of a word in the title or in what is known
 * about it. A match in the title counts most.
 */
function scoreOf(query: string, title: string, about: string) {
  const inTitle = toWords(title);
  const inAbout = toWords(about);
  const words = query.trim().split(" ");
  if (inTitle.startsWith(query)) return 4;
  if (inTitle.includes(query)) return 3;
  if (words.every((word) => inTitle.includes(` ${word}`))) return 2;
  if (inAbout.includes(query)) return 1;
  return words.every((word) => (inTitle + inAbout).includes(` ${word}`))
    ? 0
    : -1;
}

/** The best matches first. Equal ones keep their order. */
function rank<T>(
  items: T[],
  query: string,
  textOf: (item: T) => [title: string, about: string],
) {
  const found = items
    .map((item) => ({ item, score: scoreOf(query, ...textOf(item)) }))
    .filter(({ score }) => score >= 0)
    .sort((a, b) => b.score - a.score);
  return { items: found.map(({ item }) => item), best: found[0]?.score ?? -1 };
}

/** Finds nothing until a letter or a number is typed. */
export function search(
  typed: string,
  project: Project,
  prospects: Prospect[],
  today: string,
): SearchGroup[] {
  const query = toWords(typed);
  if (query === " ") return [];

  const phases = new Map(project.phases.map(({ id, name }) => [id, name]));
  const tasks = rank(
    project.tasks.toSorted(
      (a, b) =>
        Number(a.status === "Done") - Number(b.status === "Done") ||
        byUrgency(a, b),
    ),
    query,
    (task) => [
      task.title,
      [
        findMember(task.assigneeId)?.name ?? "Unassigned",
        task.assigneeId === currentUserId && "me",
        task.status,
        `${task.priority} priority`,
        task.blocker && "blocked",
        task.status !== "Done" && task.dueDate < today && "overdue",
        phases.get(task.phaseId),
      ]
        .filter(Boolean)
        .join(" | "),
    ],
  );
  const projects = rank([project], query, ({ name }) => [name, "project"]);
  const people = rank(members, query, ({ name, role, department }) => [
    name,
    `${role} ${department}`,
  ]);
  const clients = rank(prospects, query, (prospect) => [
    prospect.name,
    `${prospect.contact?.name ?? ""} | ${prospect.status} | ${prospect.need} | client`,
  ]);

  const groups: (SearchGroup & { best: number })[] = [
    { kind: "tasks", ...tasks },
    { kind: "projects", ...projects },
    { kind: "people", ...people },
    { kind: "clients", ...clients },
  ];
  return groups
    .filter(({ items }) => items.length > 0)
    .sort((a, b) => b.best - a.best);
}
