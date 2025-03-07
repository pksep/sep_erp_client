export interface IRowTable<T extends string[]> {
  id: number;
  columns: T;
}

export interface ISectionTable<T extends string[]> {
  title?: string;
  values: IRowTable<T>[];
}

export interface ISectionTableRow {
  colspan: number;
}
