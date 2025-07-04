export interface ISelectColumnTable<T extends string | number> {
  label: string;
  value: T;
}

export interface ISelectTablePrintProps<T extends string | number> {
  items: ISelectColumnTable<T>[];
}

export interface ISelectTablePrintEmit<T extends string | number> {
  (e: 'unmount-select', items: ISelectColumnTable<T>[]);
  (e: 'unmount-print'): void;
  (e: 'unmount-cancel'): void;
}

export interface ISelectColumnTableWithSelect<T extends string | number>
  extends ISelectColumnTable<T> {
  isSelect: boolean;
}

export interface IUseTableOptions<T extends string | number> {
  selectColumntTable?: ISelectColumnTable<T>[];
}
