export interface ColumnHeaderChoice {
  field: string;
  label: string;
}

export interface ColumnHeaderSelection {
  refresh: () => void;
  dispose: () => void;
}

export interface ColumnHeaderSelectionOptions {
  root: HTMLElement;
  getColumns: () => ReadonlyArray<ColumnHeaderChoice>;
  getSelected: () => ReadonlySet<string>;
  onToggle: (field: string) => void;
}
