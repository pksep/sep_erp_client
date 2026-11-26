import type {
  ProductionWall,
  ProductionZone
} from '@pksep/zod-shared/dist/production-model';
import type { GridPoint } from './interface';
import type {
  FloorPlanArchitecture,
  FloorPlanSelection
} from './interface/floor-plan';

/** Привязывает стену к ближайшей оси сетки без диагональных отрезков. */
export const wallBetween = (
  id: string,
  start: GridPoint,
  end: GridPoint
): ProductionWall => {
  const horizontal = Math.abs(end.x - start.x) >= Math.abs(end.y - start.y);

  return {
    id,
    x1: start.x,
    y1: start.y,
    x2: horizontal ? end.x : start.x,
    y2: horizontal ? start.y : end.y
  };
};

/** Направление выделения не меняет прямоугольную область зоны. */
export const zoneBetween = (
  id: string,
  start: GridPoint,
  end: GridPoint
): ProductionZone => ({
  id,
  name: 'Новая зона',
  color: '#7da4ed',
  x: Math.min(start.x, end.x),
  y: Math.min(start.y, end.y),
  width: Math.abs(end.x - start.x),
  depth: Math.abs(end.y - start.y)
});

/** Переносит только выбранный объект, сохраняя имена, цвета и остальную карту. */
export const moveFloorObject = (
  plan: FloorPlanArchitecture,
  selected: FloorPlanSelection,
  delta: GridPoint
): FloorPlanArchitecture => ({
  walls:
    selected.kind === 'wall'
      ? plan.walls.map(wall =>
          wall.id === selected.id
            ? {
                ...wall,
                x1: wall.x1 + delta.x,
                x2: wall.x2 + delta.x,
                y1: wall.y1 + delta.y,
                y2: wall.y2 + delta.y
              }
            : wall
        )
      : plan.walls,
  zones:
    selected.kind === 'zone'
      ? plan.zones.map(zone =>
          zone.id === selected.id
            ? { ...zone, x: zone.x + delta.x, y: zone.y + delta.y }
            : zone
        )
      : plan.zones
});
