import type { Milestone, ProjectTask } from "@/data/projects";

/** A day with something due on it. */
export interface CalendarDay {
  date: string;
  tasks: ProjectTask[];
  milestones: Milestone[];
}

/** A task or milestone as it is drawn in one week. */
export interface Bar {
  id: string;
  name: string;
  /** Missing for a milestone. */
  task?: ProjectTask;
  /** 0 is Monday. */
  column: number;
  span: number;
  /** The row in the week. Bars on the same day never share one. */
  lane: number;
  /** False when it began in an earlier week, or goes on in a later one. */
  isStart: boolean;
  isEnd: boolean;
}

/** What is on in a week: milestones first, then what started first. */
export function weekBars(
  week: (string | null)[],
  tasks: ProjectTask[],
  milestones: Milestone[],
): Bar[] {
  const things = [
    ...milestones.map(({ id, name, date }) => ({
      id: `milestone-${id}`,
      name,
      task: undefined,
      from: date,
      to: date,
    })),
    ...tasks
      .map((task) => ({
        id: task.id,
        name: task.title,
        task,
        from: task.startDate,
        to: task.dueDate,
      }))
      .sort(
        (a, b) => a.from.localeCompare(b.from) || b.to.localeCompare(a.to),
      ),
  ];

  /* The last column that is taken in each lane. */
  const taken: number[] = [];
  return things.flatMap(({ from, to, ...thing }) => {
    const isOn = (date: string | null) =>
      date !== null && from <= date && date <= to;
    const column = week.findIndex(isOn);
    if (column === -1) return [];
    const last = week.findLastIndex(isOn);
    let lane = taken.findIndex((end) => end < column);
    if (lane === -1) lane = taken.length;
    taken[lane] = last;
    return {
      ...thing,
      column,
      span: last - column + 1,
      lane,
      isStart: week[column] === from,
      isEnd: week[last] === to,
    };
  });
}
