/** Интерактивная DOM-копия части таблицы без второго экземпляра бизнес-компонента. */
export interface IViewportTableCopy {
  element: HTMLDivElement;
  source: HTMLElement;
  refresh: () => void;
  setVisible: (visible: boolean) => void;
  syncScroll: (left: number) => void;
  hideHints: () => void;
  dispose: () => void;
}
