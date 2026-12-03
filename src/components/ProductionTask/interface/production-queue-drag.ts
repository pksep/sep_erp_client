import type { ComputedRef, Ref } from 'vue';

/** Область таблицы и фактические даты строк для выбора начала очереди. */
export interface IQueueStartBoundaryProps {
  viewport?: HTMLElement | null;
  starts: readonly (Date | string | null | undefined)[];
  disabled?: boolean;
}

/** Часть события Sortable, необходимая для прокрутки и оформления переноса. */
export interface IProductionQueueDragEvent {
  item: HTMLElement;
  oldIndex?: number;
  originalEvent?: MouseEvent | TouchEvent;
}

/** Исходная строка и прокрутка сохраняются до первого движения мыши. */
export interface IProductionQueueDragOrigin {
  item: HTMLElement;
  parent: HTMLElement;
  index: number;
  scrollElement: HTMLElement;
  scrollTop: number;
  scrollLeft: number;
  /** Относительная высота точки захвата: 0 — верх строки, 1 — низ. */
  grabRatioY: number | null;
}

/** Геометрия области прокрутки обновляется только при изменении её расположения. */
export interface IProductionQueueDragViewport {
  left: number;
  right: number;
  top: number;
  bottom: number;
  height: number;
  maxScrollTop: number;
}

/** Общая проверка строк источника и цели в таблицах Sortable. */
export interface IProductionQueueDragMoveEvent<T> {
  draggedContext: { element: T };
  relatedContext: { element?: T };
}

/** Изолирует перестановку внутри одной таблицы, запрещая перенос между списками. */
export interface IProductionQueueDragGroup {
  name: string;
  pull: false;
  put: false;
}

/** Параметры включаются только для таблиц с улучшенным перетаскиванием. */
export interface IProductionQueueDragOptions {
  direction?: 'vertical';
  forceFallback?: boolean;
  fallbackOnBody?: boolean;
  fallbackTolerance?: number;
  scroll?: boolean;
  ghostClass?: string;
  fallbackClass?: string;
  chosenClass?: string;
}

/** Подтверждённая клиентскими ограничениями точка вставки без изменения модели до drop. */
export interface IProductionQueueDropPlacement {
  sourceKey: string;
  targetKey: string;
  placement: 'before' | 'after';
}

/** Измеренная разрешённая граница для выбора ближайшего места вставки. */
export interface IProductionQueueDropCandidate {
  element: HTMLElement;
  key: string;
  placement: 'before' | 'after';
}

export interface IProductionQueueDragControls {
  productionQueueDragOptions: ComputedRef<IProductionQueueDragOptions>;
  isPaginationSuspended: Readonly<Ref<boolean>>;
  canMoveQueueDrag: () => boolean;
  canUseSortableMove: () => boolean;
  nearestDrop: Readonly<Ref<IProductionQueueDropPlacement | null>>;
  startQueueDrag: (event: IProductionQueueDragEvent) => void;
  stopQueueDrag: () => void;
}
