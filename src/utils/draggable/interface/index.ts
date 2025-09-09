export interface IDraggableMovedEvenet<T> {
  element: T;
  oldIndex: number;
  newIndex: number;
}

export interface IDraggableRemovedEvenet<T> {
  element: T;
  oldIndex: number;
}

export interface IDraggableAddedEvenet<T> {
  element: T;
  newIndex: number;
}

export interface IDraggableChangeEvent<T = any> {
  added?: IDraggableAddedEvenet<T>;
  removed?: IDraggableRemovedEvenet<T>;
  moved?: IDraggableMovedEvenet<T>;
}
