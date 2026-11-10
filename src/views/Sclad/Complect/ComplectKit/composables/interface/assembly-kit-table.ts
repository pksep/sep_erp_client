import type { Ref } from 'vue';
import type {
  AssembleKitPaginateDtoZodType,
  ModelAssembleKit,
  ModelComment
} from '@pksep/zod-shared';
import type { IAssemblyKitRow } from '@/api/interface/assemble.interface';

export interface IAssemblyKitTable {
  rows: Ref<IAssemblyKitRow[]>;
  count: Ref<number>;
  loadPage: (data: AssembleKitPaginateDtoZodType) => Promise<void>;
  clear: () => void;
  updateKit: (kit: ModelAssembleKit) => void;
  changeKit: (kit: ModelAssembleKit) => void;
  updateComment: (comment: ModelComment, assemblyId: number) => void;
}
