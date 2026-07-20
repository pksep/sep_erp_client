export type TTableParentRowItem<T> = T & {
  id: number | string;
};

export type TTableParentRowCompareItems<T> = (
  a: TTableParentRowItem<T>,
  b: TTableParentRowItem<T>
) => number;

export interface ITableParentRowProps<T> {
  lvl?: number;
  idx?: number;
  item: TTableParentRowItem<T>;
  childrenAttribute?: string;
  prefix?: string | number;
  childrenRowClass?: string | string[];
  compareItems?: TTableParentRowCompareItems<T>;
  loadingChildrenIds?: Array<string | number>;
  // Атрибут, по которому выполняется проверка loader.
  loaderAttribureId?: keyof TTableParentRowItem<T>;
}
