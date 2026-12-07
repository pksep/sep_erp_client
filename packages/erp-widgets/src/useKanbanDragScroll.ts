import { onBeforeUnmount } from 'vue';
import type {
  KanbanDragScrollHandle,
  KanbanDragScrollOptions
} from './interface/kanban-drag-scroll';

/** Общая прокрутка проектов: прежние границы, скорость и приоритет колеса. */
export function useKanbanDragScroll(
  options: KanbanDragScrollOptions
): KanbanDragScrollHandle {
  let frame: number | null = null;
  let lastTime = 0;
  let pointerX = 0;
  let pointerY = 0;
  let byWheel = false;

  /** Снимает запланированную прокрутку после отмены, переноса или ухода. */
  function stop(): void {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastTime = 0;
  }

  /** Прежняя скорость проектов плавно возрастает у края видимой области. */
  function edgeSpeed(
    position: number,
    start: number,
    end: number,
    scale: number
  ): number {
    const edge = Math.min(48 * scale, (end - start) / 3);
    if (position < start || position > end || edge <= 0) return 0;
    if (position < start + edge) return -18 * (1 - (position - start) / edge);
    if (position > end - edge) return 18 * (1 - (end - position) / edge);

    return 0;
  }

  /** Прокручивает доску и колонку; scroll продолжает запускать прежнюю догрузку. */
  function scroll(time: number): void {
    const columns = options.getColumns();
    if (!columns || !options.isDragging()) {
      stop();

      return;
    }

    // Для страницы краями служат границы окна, а не высота всего документа.
    const isPage = columns === document.scrollingElement;
    const bounds = isPage
      ? new DOMRect(0, 0, window.innerWidth, window.innerHeight)
      : columns.getBoundingClientRect();
    const scale = isPage ? 1 : bounds.width / columns.offsetWidth || 1;
    const x = pointerX;
    const y = pointerY;
    if (
      x < bounds.left ||
      x > bounds.right ||
      y < bounds.top ||
      y > bounds.bottom
    ) {
      stop();

      return;
    }

    const viewport = options.getViewport(x, y, columns);
    const verticalBounds =
      viewport === document.scrollingElement
        ? bounds
        : viewport?.getBoundingClientRect();
    const speedY = verticalBounds
      ? edgeSpeed(
          y,
          Math.max(bounds.top, verticalBounds.top),
          Math.min(bounds.bottom, verticalBounds.bottom),
          scale
        )
      : 0;
    const speedX = options.isHorizontal()
      ? edgeSpeed(x, bounds.left, bounds.right, scale)
      : 0;
    if (!speedX && !speedY) {
      stop();

      return;
    }

    // Те же скорости проектов, независимые от частоты экрана.
    const elapsed = lastTime ? Math.min(time - lastTime, 32) : 16;
    if (viewport) viewport.scrollTop += (speedY * elapsed) / 16;
    columns.scrollLeft += (speedX * elapsed) / 16;
    lastTime = time;
    frame = requestAnimationFrame(scroll);
  }

  /** После колеса авто-прокрутка возобновляется только при движении мыши. */
  function update(x: number, y: number): void {
    if (!options.isDragging()) return;
    if (x !== pointerX || y !== pointerY) byWheel = false;
    pointerX = x;
    pointerY = y;
    if (byWheel) return;
    if (frame === null) frame = requestAnimationFrame(scroll);
  }

  /** Новый перенос снова разрешает автоматическую прокрутку у края. */
  function resetWheel(): void {
    byWheel = false;
  }

  /** Переход внутри дочерних строк не прерывает прокрутку общей доски. */
  function handleLeave(event: DragEvent): void {
    if (
      !(event.relatedTarget instanceof Node) ||
      !options.getColumns()?.contains(event.relatedTarget)
    )
      stop();
  }

  /** Shift + колесо прокручивает доску горизонтально, сохраняя исходные ограничения. */
  function handleWheel(event: WheelEvent): void {
    const columns = options.getColumns();
    if (
      options.isWheelDragging() &&
      !event.ctrlKey &&
      (event.deltaX || event.deltaY)
    ) {
      byWheel = true;
      stop();
    }
    if (!event.shiftKey || !columns) return;

    const rawDelta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;
    if (!rawDelta) return;
    const multiplier =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? columns.clientWidth
          : 1;
    const maxLeft = Math.max(0, columns.scrollWidth - columns.clientWidth);
    const nextLeft = Math.min(
      maxLeft,
      Math.max(0, columns.scrollLeft + rawDelta * multiplier)
    );
    if (nextLeft === columns.scrollLeft) return;

    event.preventDefault();
    columns.scrollLeft = nextLeft;
  }

  onBeforeUnmount(stop);

  return { stop, update, resetWheel, handleLeave, handleWheel };
}
