import type { GridPoint } from './interface';
import type {
  SceneAnchor,
  SceneLabel,
  SceneRectangle
} from './interface/scene';

/** Проверяет экранные плашки, не меняя допустимость размещения станков на общей карте. */
export const labelsOverlap = (a: SceneRectangle, b: SceneRectangle): boolean =>
  a.left < b.left + b.width + 6 &&
  a.left + a.width + 6 > b.left &&
  a.top < b.top + b.height + 6 &&
  a.top + a.height + 6 > b.top;

/** Сохраняет читаемый размер текста; на дальнем плане оставляет аватарку очереди и операцию. */
export const layoutSceneLabels = (
  anchors: SceneAnchor[],
  viewport: GridPoint,
  emphasizedId: string | null,
  reserved: SceneRectangle[] = []
): SceneLabel[] => {
  const placed: SceneLabel[] = [];
  const ordered = anchors
    .filter(anchor => anchor.visible)
    .sort((a, b) =>
      a.id === emphasizedId
        ? -1
        : b.id === emphasizedId
          ? 1
          : a.point.y - b.point.y
    );

  for (const anchor of ordered) {
    const compact = anchor.span < 70 && anchor.id !== emphasizedId;
    const widths = compact ? [112] : [190, 112];
    let result: SceneLabel | null = null;

    for (const width of widths) {
      const height = width === 190 ? 52 : 38;
      const desired = {
        x: anchor.point.x - width / 2,
        y: anchor.point.y - height - 8
      };
      const candidates: GridPoint[] = [];

      // Сначала ищем ближайшее место над станком, затем соседние ряды и колонки.
      for (let row = -3; row <= 3; row += 1) {
        for (let column = -2; column <= 2; column += 1) {
          candidates.push({
            x: Math.max(
              12,
              Math.min(
                viewport.x - width - 12,
                desired.x + column * (width + 8)
              )
            ),
            y: Math.max(
              60,
              Math.min(viewport.y - height - 65, desired.y + row * (height + 8))
            )
          });
        }
      }
      // Запасные свободные слоты сохраняют отсутствие пересечений даже на плотной старой карте.
      for (let y = 60; y <= viewport.y - height - 65; y += height + 8) {
        for (let x = 12; x <= viewport.x - width - 12; x += width + 8)
          candidates.push({ x, y });
      }
      candidates.sort(
        (a, b) =>
          Math.hypot(a.x - desired.x, a.y - desired.y) -
          Math.hypot(b.x - desired.x, b.y - desired.y)
      );

      for (const point of candidates) {
        const candidate: SceneLabel = {
          ...anchor,
          left: point.x,
          top: point.y,
          width,
          height,
          compact: width !== 190
        };

        if (viewport.x < width + 24 || viewport.y < height + 125) continue;
        if (placed.some(label => labelsOverlap(label, candidate))) continue;
        if (reserved.some(area => labelsOverlap(area, candidate))) continue;
        if (
          ordered.some(
            item => item.bounds && labelsOverlap(item.bounds, candidate)
          )
        )
          continue;

        result = candidate;
        break;
      }
      if (result) break;
    }
    if (result) placed.push(result);
  }

  return placed;
};
