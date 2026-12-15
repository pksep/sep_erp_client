import type { Ref } from 'vue';

export interface ITableWindowPrint<TRow> {
  printRows: Readonly<Ref<TRow[] | null>>;
  printTable: Ref<HTMLElement | null>;
  isPreparingPrint: Readonly<Ref<boolean>>;
  preparePrint(): Promise<HTMLElement | string | null>;
}
