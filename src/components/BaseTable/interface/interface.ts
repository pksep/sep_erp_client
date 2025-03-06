export type TColumnStyles = 'base-table__td_center';
export interface ITableStyles {
  columnCount: number;
  styles: TColumnStyles[];
}
export interface IRowTable<T extends string[]> {
  id: number;
  columns: T;
}

export interface ISectionTable<T extends string[]> {
  title?: string;
  values: IRowTable<T>[];
}

export interface IBaseTable<T extends string[] = string[]> {
  headers: T;
  sections: ISectionTable<T>[];
  styles?: ITableStyles[];
}
