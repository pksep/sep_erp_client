import type { Ref } from 'vue';

export interface IGanttPanState {
  pointerId: number;
  startX: number;
  startY: number;
  scrollLeft: number;
  scrollTop: number;
  scale: number;
  started: boolean;
}

export interface IGanttPanControls {
  isPanning: Ref<boolean>;
  start: (event: PointerEvent) => void;
  suppressClick: (event: MouseEvent) => void;
  cancel: () => void;
}
