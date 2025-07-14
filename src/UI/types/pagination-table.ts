export type ParametrsType = {
  id: number;
  type: string;
};

export interface IBasePaginationTableNewEmits<T> {
  (e: 'unmountSet', model: T): void;
  (e: 'unmountDbSet', model: T): void;
}
