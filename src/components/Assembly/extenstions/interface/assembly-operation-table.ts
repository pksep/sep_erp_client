import type { Ref } from 'vue';
import type {
  GetAssembleByOperationPaginationDtoZodType,
  IPaginationReturnData,
  ModelAssemble,
  ModelMarks
} from '@pksep/zod-shared';
import type { IAssemblyOperationRow } from '@/api/interface/assemble.interface';

export interface IAssemblyOperationTable {
  rows: Ref<IAssemblyOperationRow[]>;
  count: Ref<number>;
  loadPage: (
    data: GetAssembleByOperationPaginationDtoZodType
  ) => Promise<IPaginationReturnData<IAssemblyOperationRow> | null>;
  clear: () => void;
  updateProcess: (assembly: ModelAssemble) => void;
  updateMark: (mark: ModelMarks) => void;
  addMark: (mark: ModelMarks) => void;
}
