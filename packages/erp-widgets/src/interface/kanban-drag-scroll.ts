export interface KanbanDragScrollOptions {
  getColumns: () => HTMLElement | null;
  isDragging: () => boolean;
  isWheelDragging: () => boolean;
  isHorizontal: () => boolean;
  getViewport: (
    x: number,
    y: number,
    columns: HTMLElement
  ) => HTMLElement | null;
}

export interface KanbanDragScrollHandle {
  stop: () => void;
  update: (x: number, y: number) => void;
  resetWheel: () => void;
  handleLeave: (event: DragEvent) => void;
  handleWheel: (event: WheelEvent) => void;
}
