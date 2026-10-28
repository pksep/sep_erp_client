import type { Ref } from 'vue';

export interface ITableRows<T> {
  rows: Ref<T[]>;
  count: Ref<number>;
  clear: () => void;
}
