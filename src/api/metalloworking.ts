import serverApi from '@/utils/api/server-api';
import type {
  IComingPaginationResponse,
  TComingPaginationRequest
} from './interface/coming-pagination.interface';
import {
  ModelMetaloworking,
  GetMetaloworkingPaginationDtoZodType,
  IPaginationReturnData,
  GetMetaloworkingByOperationPaginationDtoZodType,
  ModelMetaloworkingByOperation,
  GetMetaloworkingComingDtoZodType
} from '@pksep/zod-shared';
import type { TWithWarehouseReadinessDateFilter } from '@/utils/interface/warehouse-readiness-date-filter';

const useMetalloworking = () => {
  const shapeBid = async (data: any): Promise<any> => {
    const res = await serverApi.post(`/metaloworking/shapebid`, data, {
      parsed: true
    });
    return res;
  };

  const fetchMetalloworkingByDetalIdLight = async (
    detalId: number
  ): Promise<ModelMetaloworking> => {
    const result = serverApi.get(`/metaloworking/bydetal/light/${detalId}`, {
      parsed: true
    });

    return result;
  };

  /**
   * Загружает металлообработку с контекстом выбранного ПЗ при его наличии.
   * @param id Идентификатор металлообработки.
   * @param productionTaskId Идентификатор выбранного производственного задания.
   */
  const fetchById = async (
    id: number,
    productionTaskId?: number | null
  ): Promise<ModelMetaloworking> => {
    // Runtime-проверка не допускает строковые undefined/null в query-параметре.
    const isProductionTaskIdValid =
      typeof productionTaskId === 'number' &&
      Number.isInteger(productionTaskId) &&
      productionTaskId > 0;
    // Без выбранного ПЗ оставляем прежний URL и выбор последнего задания.
    const productionTaskQuery = isProductionTaskIdValid
      ? `?productionTaskId=${productionTaskId}`
      : '';
    const res = await serverApi.get(
      `/metaloworking/${id}${productionTaskQuery}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchByIdLight = async (id: number): Promise<ModelMetaloworking> => {
    const res = await serverApi.get(`/metaloworking/light/${id}`, {
      parsed: true
    });
    return res;
  };

  const fetchPagination = async (
    data: TWithWarehouseReadinessDateFilter<GetMetaloworkingPaginationDtoZodType>,
    signal?: AbortSignal
  ): Promise<IPaginationReturnData<ModelMetaloworking>> => {
    const res = await serverApi.post(`/metaloworking/pagination`, data, {
      parsed: true,
      requset: {
        signal
      }
    });
    return res;
  };

  const deleteMetalloworking = async (
    id: number
  ): Promise<ModelMetaloworking> => {
    const res = await serverApi.delete(`/metaloworking/${id}`, {
      parsed: true
    });
    return res;
  };

  const combackMetallowork = async (id: number): Promise<number> => {
    const res = await serverApi.put(
      `/metaloworking/comback/${id}`,
      {},
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchOperationPagination = async (
    data: GetMetaloworkingByOperationPaginationDtoZodType,
    signal?: AbortSignal
  ): Promise<IPaginationReturnData<ModelMetaloworkingByOperation>> => {
    const res = await serverApi.post(
      `/metaloworking/pagination/operations`,
      data,
      {
        parsed: true,
        requset: {
          signal
        }
      }
    );
    return res;
  };

  /** Загружает страницу прихода и доступность по всей выборке деталей. */
  const fetchComingPagination = async (
    data: TComingPaginationRequest<GetMetaloworkingComingDtoZodType>
  ): Promise<IComingPaginationResponse<ModelMetaloworking>> => {
    // Не ограничиваем признак доступности строками загруженной страницы.
    const res = await serverApi.post(`/metaloworking/coming/pagination`, data, {
      parsed: true
    });
    return res;
  };

  const fetchMetalloworkingComplectation = async (
    data: GetMetaloworkingByOperationPaginationDtoZodType,
    signal?: AbortSignal
  ): Promise<IPaginationReturnData<ModelMetaloworking>> => {
    const res = await serverApi.post(
      `/metaloworking/pagination/operations/complectation`,
      data,
      { parsed: true, requset: { signal } }
    );

    return res;
  };

  return {
    shapeBid,
    fetchById,
    fetchByIdLight,
    fetchPagination,
    deleteMetalloworking,
    combackMetallowork,
    fetchOperationPagination,
    fetchComingPagination,
    fetchMetalloworkingByDetalIdLight,
    fetchMetalloworkingComplectation
  };
};

export default useMetalloworking;
