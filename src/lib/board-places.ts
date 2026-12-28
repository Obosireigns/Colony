/* Where the cards of a board are. Any list works, as long as each thing in it
   has an id and a status: the tasks of a project and the prospects do. */

export interface BoardItem {
  id: string;
  status: string;
}

/** Where a card sits on a board. The index is counted from 0. */
export interface Place<Status extends string = string> {
  status: Status;
  index: number;
}

export function itemsIn<T extends BoardItem>(items: T[], status: T["status"]) {
  return items.filter((item) => item.status === status);
}

export function placeOf<T extends BoardItem>(
  items: T[],
  item: T,
): Place<T["status"]> {
  return {
    status: item.status,
    index: itemsIn(items, item.status).indexOf(item),
  };
}

/** The items as they would be with one of them in another place. */
export function placeItem<T extends BoardItem>(
  items: T[],
  id: string,
  { status, index }: Place<T["status"]>,
): T[] {
  const item = items.find((other) => other.id === id);
  if (!item) return items;
  const others = items.filter((other) => other !== item);
  const column = itemsIn(others, status);
  const next = column[index];
  const last = column.at(-1);

  /* The columns share one list, so an empty column has no place of its own. */
  let at = items.indexOf(item);
  if (next) at = others.indexOf(next);
  else if (last) at = others.indexOf(last) + 1;
  return others.toSpliced(at, 0, { ...item, status });
}
