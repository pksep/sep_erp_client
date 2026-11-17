import type { Ref } from 'vue';
import type useMetalloworking from '@/api/metalloworking';
import type {
  GetMetaloworkingComingDtoZodType,
  IComingPaginationResponse,
  ModelMetaloworkingComing
} from '@pksep/zod-shared';
import type { TMetalworkingPlanRow } from '@/api/interface/metalworking-table.interface';

export interface IMetalworkingTable {
  getMetaloworkings: Ref<TMetalworkingPlanRow[]>;
  getMetaloworkingsCount: Ref<number>;
  fetchMetaloworkingPagination: ReturnType<
    typeof useMetalloworking
  >['fetchPagination'];
  fetchMetalloworkingDelete: ReturnType<
    typeof useMetalloworking
  >['deleteMetalloworking'];
  clearMetallworking: () => void;
}

/** Поступления имеют собственную серверную модель и отдельную выборку. */
export interface IComingMetalworkingTable {
  getMetaloworkings: Ref<ModelMetaloworkingComing[]>;
  getMetaloworkingsCount: Ref<number>;
  fetchMetaloworkingComing: (
    data: GetMetaloworkingComingDtoZodType
  ) => Promise<IComingPaginationResponse<ModelMetaloworkingComing> | null>;
  clearMetallworking: () => void;
}
