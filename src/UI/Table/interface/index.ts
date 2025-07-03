export interface ISelectColumnTable<T> {
  label: string;
  value: T;
}

export interface ISelectTablePrintProps<T> {
  items: ISelectColumnTable<T>[];
}

export interface ISelectColumnTableWithSelect<T> extends ISelectColumnTable<T> {
  isSelect: boolean;
}
