export interface ISelectColumnTable<T> {
  label: string;
  value: T;
}

export interface ISelectTablePrintProps<T> {
  items: ISelectColumnTable<T>[];
}

export interface ISelectTablePrintEmit<T> {
  (e: 'unmount-select', items: ISelectColumnTable<T>);
  (e: 'unmount-print'): void;
  (e: 'unmount-cancel'): void;
}

export interface ISelectColumnTableWithSelect<T> extends ISelectColumnTable<T> {
  isSelect: boolean;
}

export interface IUseTableOptions<T> {
  selectColumntTable?: ISelectColumnTable<T>[];
}
