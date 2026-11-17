import type { Ref } from 'vue';
import type {
  EnumAssembleCominFilter,
  EnumMetalloworkinCominFilter,
  ModelAssembleComing,
  ModelMetaloworkingComing,
  ParentTypeEnum
} from '@pksep/zod-shared';
import type { IComing, IKitAssemble } from './interfaces';

/** Фильтры, сортировка и индикаторы текущей выборки прихода. */
export interface IComingTableState<TFilter> {
  isScrolling: boolean;
  isRefreshing: boolean;
  hasAvailableComing: boolean;
  requiredDateSortDesc: boolean | undefined;
  page: number;
  searchString: string;
  parentType: ParentTypeEnum | null;
  parentId: number | null;
  filters: TFilter;
}

/** Управление собственной выборкой без общих хранилищ строк. */
export interface IComingTableControls<TFilter> {
  state: IComingTableState<TFilter>;
  callPagination: (event: Event) => void;
  paginationFetch: () => Promise<void>;
  clearPagination: (preserveAvailability?: boolean) => void;
  resetFilter: () => void;
}

export interface IComingAssembleTable
  extends IComingTableControls<EnumAssembleCominFilter> {
  fetchAssembleComing: () => Promise<void>;
  getAssembles: Ref<ModelAssembleComing[]>;
  getAssemblesCount: Ref<number>;
  getAssembleComing: (comings: ModelAssembleComing[]) => IComing[];
  getKitsByAssembleId: (
    id: number,
    maxCreateQuantity?: number
  ) => Promise<IKitAssemble[] | null>;
}

export interface IComingMetalloworkingTable
  extends IComingTableControls<EnumMetalloworkinCominFilter> {
  fetchMetaloworkingComing: () => Promise<void>;
  getMetaloworkings: Ref<ModelMetaloworkingComing[]>;
  getMetaloworkingsCount: Ref<number>;
  getMetalloworkingComing: (comings: ModelMetaloworkingComing[]) => IComing[];
}
