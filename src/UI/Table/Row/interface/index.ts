export type TTableParentRowItem<T> = T & {
  id: number;
};

export interface ITableParentRowProps<T> {
  lvl?: number;
  idx?: number;
  item: TTableParentRowItem<T>;
  childrenAttribute?: string;
  prefix?: string | number;
}
