export interface ITaskPointerDragOptions {
  onMove: (x: number, y: number) => void;
  onDrop: () => void;
  onEnd: () => void;
}

export interface ITaskPointerDragState {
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
