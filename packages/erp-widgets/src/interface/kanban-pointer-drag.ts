export interface KanbanPointerDragOptions {
  /** Позволяет странице выбрать карточку и разрешённую область её захвата. */
  getSource?: (event: PointerEvent) => HTMLElement | null;
  onMove: (x: number, y: number) => void;
  onDrop: () => void;
  onEnd: () => void;
}

export interface KanbanPointerDragHandle {
  start: (event: PointerEvent, onStart: () => void) => void;
  cancel: () => void;
}

export interface KanbanPointerDragState {
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  source: HTMLElement;
  started: boolean;
  onStart: () => void;
  preview: HTMLElement | null;
  offsetX: number;
  offsetY: number;
}
