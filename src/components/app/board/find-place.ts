import {
  closestCenter,
  type CollisionDetection,
  type DroppableContainer,
} from "@dnd-kit/core";

/**
 * Finds what a dragged card is over: first the column under the pointer, or the
 * nearest one, then the nearest card in it. An empty column is found itself.
 */
export const findPlace: CollisionDetection = (args) => {
  const { droppableContainers, droppableRects, pointerCoordinates, collisionRect } =
    args;
  const x = pointerCoordinates?.x ?? collisionRect.left + collisionRect.width / 2;

  let column: DroppableContainer | undefined;
  let shortest = Infinity;
  for (const container of droppableContainers) {
    const rect = droppableRects.get(container.id);
    if (!rect || !container.data.current?.isColumn) continue;
    const distance = Math.max(rect.left - x, x - rect.right, 0);
    if (distance < shortest) {
      shortest = distance;
      column = container;
    }
  }
  if (!column) return [];

  const cards = droppableContainers.filter(
    ({ data }) =>
      !data.current?.isColumn &&
      data.current?.status === column.data.current?.status,
  );
  return cards.length > 0
    ? closestCenter({ ...args, droppableContainers: cards })
    : [{ id: column.id }];
};
