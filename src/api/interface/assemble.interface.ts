import type {
  ModelAssemble,
  ModelAssembleKit,
  ModelCbed,
  ModelComment,
  ModelOperation,
  ModelProduct,
  ModelTechProcess
} from '@pksep/zod-shared';

/** Дополнительные поля строки, возвращаемой таблицей сборочных операций. */
export interface IAssemblyOperationRow
  extends Omit<ModelAssemble, 'precentCreated'> {
  precentCreated?: string | number;
  entity?: ModelCbed | ModelProduct;
  current?: ModelOperation & { countCreated: number };
}

/** Сервер возвращает сборку с наборами, а не отдельный набор. */
export interface IAssemblyKitRow
  extends Omit<ModelAssemble, 'tech_process' | 'assembly_kits'> {
  tech_process?: ModelTechProcess | [] | null;
  assembly_kits?: ModelAssembleKit[] | null;
  kit?: ModelAssembleKit;
  comment?: ModelComment | null;
  startTime?: string | Date | null;
  isOrderedByStockOrder?: boolean;
}
