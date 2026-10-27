import type { ComputedRef, Ref } from 'vue';
import type { ModelInaction } from '@pksep/zod-shared';
import type { IAttrFile } from '@/stores/interfaces/settings';

/** Состояние и операции таблицы резервных копий. */
export interface IDbTable {
  getDB: Ref<IAttrFile[]>;
  choosedDb: Ref<IAttrFile | null>;
  countBackups: ComputedRef<number>;
  countLabel: ComputedRef<string>;
  isUpdateDb: Ref<boolean>;
  sortedDbByDateDesc: ComputedRef<IAttrFile[]>;
  handleChooseDb(attr: IAttrFile | null): void;
  fetchAllDump(): Promise<IAttrFile[]>;
  pushNewDB(): Promise<void>;
  dropDB(): Promise<void>;
  loadDb(): Promise<void>;
  downloadDb(): Promise<void>;
}

/** Локальное редактирование времени бездействия. */
export interface IInactionSettings {
  inaction: Ref<number>;
  isCanChange: ComputedRef<boolean>;
  fetchInaction(): Promise<ModelInaction | null>;
  changeInaction(): Promise<void>;
}
