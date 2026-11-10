import serverApi from '@/utils/api/server-api';
import {
  ActionEntityTypes,
  AssembleKitPaginateDtoZodType,
  AssemblyPaginateDtoZodType,
  assemblyWaybillType,
  CreateAssembleKitDtoType,
  GetAssembleByOperationPaginationDtoZodType,
  GetAssembleComingDtoZodType,
  IComingPaginationResponse,
  GetAssemblePaginationDtoZodType,
  GetAssembleScladPaginationDtoZodType,
  GetDeepDeficitObjectDtoZodType,
  IPaginationReturnData,
  IzdType,
  ModelAssemble,
  ModelAssembleKit,
  UpdateAssembleKitDtoZodType
} from '@pksep/zod-shared';
import type { TWithWarehouseReadinessDateFilter } from '@/utils/interface/warehouse-readiness-date-filter';
import type { ModelAssembleComing } from '@pksep/zod-shared';
import type {
  IAssemblyKitRow,
  IAssemblyOperationRow
} from './interface/assemble.interface';
import type {
  IDeficitResponse,
  IDeepDeficitResponse
} from './interface/deficit.interface';

const useAssemble = () => {
  const fetchAssembleByIzdIdLight = async (
    id: number,
    typeIzd: IzdType
  ): Promise<ModelAssemble> => {
    const result = await serverApi.get(`/assemble/byizd/${id}/${typeIzd}`, {
      parsed: true
    });

    return result;
  };

  const fetchAssembleByIdLight = async (
    id: number
  ): Promise<ModelAssemble | boolean> => {
    const res = await serverApi.get(`/assemble/light/${id}`, {
      parsed: true
    });

    return res;
  };

  /** Загружает полный дефицит вместе со счётчиками операций выбранных путей. */
  const fetchDeepDeficit = async (
    data: GetDeepDeficitObjectDtoZodType
  ): Promise<IDeepDeficitResponse> => {
    // Используем существующий маршрут с проверкой доступа к корню дефицита.
    const res = await serverApi.post(`/assemble/deficit/deep`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAssembleKitById = async (
    id: number
  ): Promise<ModelAssembleKit> => {
    const res = await serverApi.get(`/assemble/complectkit/${id}`, {
      parsed: true
    });
    return res;
  };

  /** Загружает страницу прихода и общий признак доступности до пагинации. */
  const fetchAssembleComing = async (
    data: GetAssembleComingDtoZodType
  ): Promise<IComingPaginationResponse<ModelAssembleComing>> => {
    const res = await serverApi.post(`/assemble/coming/pagination`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAssemblePagination = async (
    data: GetAssemblePaginationDtoZodType,
    signal: AbortSignal
  ): Promise<
    IPaginationReturnData<ModelAssemble> & {
      notOrderedAssembleCount: number;
      complect: number[];
    }
  > => {
    const res = await serverApi.post(`/assemble/pagination`, data, {
      parsed: true,
      requset: {
        signal
      }
    });
    return res;
  };

  /**
   * Получает страницу сборок для склада.
   * @param data - Параметры пагинации и фильтрации.
   * @param signal - Сигнал отмены активного запроса.
   * @returns Страница складских сборок.
   */
  const fetchAssembleScladPagination = async (
    data: TWithWarehouseReadinessDateFilter<GetAssembleScladPaginationDtoZodType>,
    signal?: AbortSignal
  ): Promise<IPaginationReturnData<ModelAssemble>> => {
    // Передаем signal только для вызовов, которым нужна отмена запроса.
    const res = await serverApi.post(`/assemble/sclad/pagination`, data, {
      parsed: true,
      requset: signal
        ? {
            signal
          }
        : undefined
    });
    return res;
  };

  const fetchAssemblePlan = async (
    data: AssemblyPaginateDtoZodType,
    signal?: AbortSignal
  ): Promise<IPaginationReturnData<ModelAssemble>> => {
    const res = await serverApi.post(`/assemble/asstoplan`, data, {
      parsed: true,
      requset: {
        signal
      }
    });
    return res;
  };

  /** Загружает краткий дефицит по разрешению типа исходной комплектации. */
  const fetchDeficitComplectation = async (
    id: number,
    type: IzdType
  ): Promise<IDeficitResponse> => {
    return serverApi.get(`/assemble/deficit/components/${type}/${id}`, {
      parsed: true
    });
  };

  /**
   * Загружает сборку и при необходимости привязывает операции к выбранному ПЗ.
   * @param id Идентификатор сборки.
   * @param productionTaskId Идентификатор выбранного производственного задания.
   */
  const fetchAssembleById = async (
    id: number,
    productionTaskId?: number | null
  ): Promise<ModelAssemble> => {
    // Runtime-проверка не допускает строковые undefined/null в query-параметре.
    const isProductionTaskIdValid =
      typeof productionTaskId === 'number' &&
      Number.isInteger(productionTaskId) &&
      productionTaskId > 0;
    // Для обычного производственного пути сохраняем прежний адрес запроса.
    const productionTaskQuery = isProductionTaskIdValid
      ? `?productionTaskId=${productionTaskId}`
      : '';
    const res = await serverApi.get(`/assemble/${id}${productionTaskQuery}`, {
      parsed: true
    });
    return res;
  };

  const deleteAssemble = async (id: number): Promise<ModelAssemble> => {
    const res = await serverApi.delete(`/assemble/${id}`, {
      parsed: true
    });
    return res;
  };

  const combackAssemble = async (id: number): Promise<number> => {
    const res = await serverApi.put(
      `/assemble/comback/${id}`,
      {},
      {
        parsed: true
      }
    );
    return res;
  };

  /** Загружает строки сборочных операций с дополнительными полями таблицы. */
  const fetchAssembleTypeOperationPagination = async (
    data: GetAssembleByOperationPaginationDtoZodType
  ): Promise<IPaginationReturnData<IAssemblyOperationRow>> => {
    const res = await serverApi.post(`/assemble/pagination/operation`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAssembleWaybill = async (
    assembleId: number
  ): Promise<assemblyWaybillType> => {
    const res = await serverApi.get(`/assemble/waybill/${assembleId}`, {
      parsed: true
    });
    return res;
  };

  const createAssembleKit = async (
    data: CreateAssembleKitDtoType
  ): Promise<ModelAssembleKit> => {
    const res = await serverApi.post(`/assemble/complectkit/create`, data, {
      parsed: true
    });
    return res?.data;
  };

  /** Загружает сборки с наборами через существующий маршрут пагинации. */
  const fetchAssembleKitPagination = async (
    data: AssembleKitPaginateDtoZodType
  ): Promise<IPaginationReturnData<IAssemblyKitRow>> => {
    const res = await serverApi.post(`/assemble/complectkit/getall/`, data, {
      parsed: true
    });
    return res;
  };

  const fetchCountDisactiveKits = async (
    type: IzdType | 'all'
  ): Promise<number> => {
    const res = await serverApi.get(
      `/assemble/complectkit/disactive/count/${type}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchCountActiveKitsById = async (
    id: number,
    type: IzdType
  ): Promise<number> => {
    const res = await serverApi.get(
      `/assemble/complectkit/active/count/${id}/${type}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchAssemblyByParent = async (
    data: any
  ): Promise<IPaginationReturnData<ModelAssemble>> => {
    const res = await serverApi.post(`/assemble/relative`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAssembleKitByAssId = async (
    assembly_id: number
  ): Promise<ModelAssembleKit[]> => {
    const res = await serverApi.get(
      `/assemble/complectkit/getbyassembly/${assembly_id}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const updateAssembleKitResponsible = async (
    id: number,
    userId: number
  ): Promise<ModelAssembleKit> => {
    const res = await serverApi.get(
      `/assemble/complectkit/update_responsible/${id}/${userId}`,
      {
        parsed: true
      }
    );
    return res;
  };

  /** Сохраняет набор, поддерживая существующую отправку формы с вложениями. */
  const updateAssembleKit = async (
    data: UpdateAssembleKitDtoZodType | FormData
  ): Promise<ModelAssembleKit> => {
    const res = await serverApi.put(`/assemble/complectkit/update`, data, {
      parsed: true
    });
    return res?.data;
  };

  const fetchAssembleByIzdId = async (
    id: number,
    typeIzd: IzdType
  ): Promise<ModelAssemble> => {
    const res = await serverApi.get(`/assemble/byizd/${id}/${typeIzd}`, {
      parsed: true
    });
    return res;
  };

  const uncomplectAssembleKit = async (
    kitId: number,
    uncomplectQuntity: number
  ): Promise<ModelAssembleKit> => {
    const res = await serverApi.delete(
      `/assemble/uncomplect/${kitId}/${uncomplectQuntity}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const banAssembleKit = async (kitId: number): Promise<boolean> => {
    const res = await serverApi.delete(`/assemble/complect/ban/${kitId}`, {
      parsed: true
    });
    return Boolean(res);
  };

  const exportExcelAssembly = async (): Promise<Blob> => {
    const res = await serverApi.get(`/assemble/upload_to_excel`, {
      parsed: false // We need the response to get the blob
    });
    return res.blob();
  };

  const fetchCountValueKitByObj = async (
    izdId: number,
    izdType: IzdType
  ): Promise<{
    collected: number;
    submitted: number;
  }> => {
    const res = await serverApi.get(
      `/assemble/count_value_by_obj/${izdId}/${izdType}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchKitsByParents = async (
    entityId: number,
    entityType: ActionEntityTypes
  ) => {
    const res = await serverApi.get(
      `/assemble/kits-by-parents/${entityId}/${entityType}`,
      {
        parsed: true
      }
    );
    return res;
  };

  return {
    fetchAssembleByIzdIdLight,
    fetchAssembleByIdLight,
    fetchDeepDeficit,
    fetchAssembleKitById,
    fetchAssembleComing,
    fetchAssemblePagination,
    fetchAssembleScladPagination,
    fetchAssemblePlan,
    fetchAssembleById,
    fetchDeficitComplectation,
    deleteAssemble,
    combackAssemble,
    fetchAssembleTypeOperationPagination,
    fetchAssembleWaybill,
    createAssembleKit,
    fetchAssembleKitPagination,
    fetchCountDisactiveKits,
    fetchCountActiveKitsById,
    fetchAssemblyByParent,
    fetchAssembleKitByAssId,
    updateAssembleKitResponsible,
    updateAssembleKit,
    fetchAssembleByIzdId,
    uncomplectAssembleKit,
    banAssembleKit,
    exportExcelAssembly,
    fetchCountValueKitByObj,
    fetchKitsByParents
  };
};

export default useAssemble;
