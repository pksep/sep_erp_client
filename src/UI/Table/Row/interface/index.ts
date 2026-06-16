export type TTableParentRowItem<T> = T & {
  id: number;
  [key: string]: unknown;
};

export interface ITableParentRowProps<T> {
  lvl?: number;
  item: TTableParentRowItem<T>;
  childrenAttribute: string;
}
