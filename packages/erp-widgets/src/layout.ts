import type { WidgetLayoutItem, WidgetPosition } from './interface/widgets';

/** Находит первое свободное место по алгоритму Dashboard SmartPress. */
export function findWidgetPosition(
  layout: WidgetLayoutItem[],
  w: number,
  h: number
): WidgetPosition {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || w > 12 || h < 1)
    throw new Error('Invalid widget dimensions');
  let y = 0;
  while (true) {
    for (let x = 0; x <= 12 - w; x++) {
      const collision = layout.some(
        item =>
          !(
            item.x + item.w <= x ||
            x + w <= item.x ||
            item.y + item.h <= y ||
            y + h <= item.y
          )
      );
      if (!collision) return { x, y };
    }
    y++;
  }
}

/** Поток новых данных не должен сбрасывать активное перемещение или изменение размера. */
export function sameWidgetLayout(
  a: WidgetLayoutItem[],
  b: WidgetLayoutItem[]
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (item, index) =>
        item.i === b[index].i &&
        item.x === b[index].x &&
        item.y === b[index].y &&
        item.w === b[index].w &&
        item.h === b[index].h
    )
  );
}
