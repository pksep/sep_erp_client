export type TTableParentRowItem<T> = T & {
  id: number;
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
  childrenRowClass?: string;
  compareItems?: TTableParentRowCompareItems<T>;
  loadingChildrenIds?: number[];
  // Атрибут по которому выполняется проверка лоайдера
  loaderAttribureId?: string;
}
