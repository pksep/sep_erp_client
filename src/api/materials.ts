import serverApi from '@/utils/api/server-api';
import type {
  IMaterialAlias,
  IMaterialMeasurementCoefficientRestrictionsInfo
} from '@/api/interface/interface';
import type { IRelativesProductionTaskResponse } from '@/api/interface/relatives-production-task.interface';
import {
  CreateMaterialDtoZodType,
  type GetMaterialIncludeDtoZodType,
  IResponseRowsPagination,
  ModelMaterial,
  ModelMaterialShipmentsResponse,
  GetMaterialDeficitDto,
  IPaginationReturnData,
  ModelTypeMaterial,
  GetMaterialsPaginateDtoZodType,
  CreateSubtypeMaterialDtoZodType,
  type IWorkpieceMassFormulasResponse
} from '@pksep/zod-shared';

export type {
  IDefaultTypeMaterialCharacteristic,
  IWorkpieceMassFormula,
  IWorkpieceMassFormulasResponse
} from '@pksep/zod-shared';

const useMaterials = () => {
  /**
   * Возвращает дефицит по материалам
   * @param dto
   * @returns
   */
  const fetchDeficitMaterial = async (
    dto: GetMaterialDeficitDto,
    signal?: AbortSignal
  ): Promise<IResponseRowsPagination<ModelMaterial>> => {
    const result = await serverApi.post('/material/deficits', dto, {
      parsed: true,
      requset: {
        signal
      }
    });

    return result;
  };

  /**
   * Возвращает материал с заказами покупателей и заказами склада
   * @param id
   * @returns
   */
  const fetchShipmentAndOrders = async (
    id: number
  ): Promise<ModelMaterialShipmentsResponse> => {
    const result = await serverApi.get(`/material/shipments/${id}`, {
      parsed: true
    });
    return result;
  };

  /**
   * Возвращает материал по id
   * @param id id материала
   * @param light флаг на указание получения со всеми моделями
   * @returns
   */
  const fetchMaterialById = async (
    id: number,
    light: boolean = true
  ): Promise<ModelMaterial> => {
    const result = await serverApi.get(
      `/material/material/get/${id}/${light}`,
      {
        parsed: true
      }
    );
    return result;
  };

  /**
   * Возвращает связанные данные материала по списку включений.
   * @param data идентификатор материала и список связанных данных
   * @returns материал с запрошенными связанными данными
   */
  const fetchMaterialIncludes = async (
    data: GetMaterialIncludeDtoZodType
  ): Promise<ModelMaterial> => {
    // Запрашиваем только связанные данные, перечисленные в DTO.
    const result = await serverApi.post('/material/material/include', data, {
      parsed: true
    });

    // Возвращаем распарсенный ответ без изменения его структуры.
    return result;
  };

  /**
   * Возвращает список алиасов материала
   * @param id id материала
   * @returns
   */
  const fetchMaterialAliases = async (
    id: number
  ): Promise<IMaterialAlias[]> => {
    const result = await serverApi.get(`/material/aliases/${id}`, {
      parsed: true
    });

    return result;
  };

  /**
   * Создает алиас материала
   * @param data
   * @returns
   */
  const createMaterialAlias = async (data: {
    material_id: number;
    alias: string;
    default?: boolean;
  }): Promise<IMaterialAlias> => {
    const result = await serverApi.post(`/material/aliases`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает родительские ПЗ по id материала
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (
    id: number
  ): Promise<IRelativesProductionTaskResponse<ModelMaterial>> => {
    const res = await serverApi.get(
      `/material/relatives/production/task/${id}`,
      {
        parsed: true
      }
    );
    return res;
  };

  /**
   * Подгружает список типов материала
   * @param data
   * @returns
   */
  const fetchAllTypeMaterialPagination = async (
    data: Omit<
      GetMaterialsPaginateDtoZodType,
      | 'filterByTime'
      | 'filterByAttention'
      | 'typeMaterialId'
      | 'subtypeMaterialId'
    > & {
      filterByTime?: boolean | undefined;
      filterByAttention?: boolean | undefined;
      typeMaterialId?: number | null | undefined;
      subtypeMaterialId?: number | null | undefined;
    }
  ): Promise<IPaginationReturnData<ModelTypeMaterial>> => {
    const result = await serverApi.post(
      `/material/pagination/type-material`,
      data,
      {
        parsed: true
      }
    );

    return result;
  };

  /**
   * Обновляет подтип материала
   * @param data
   * @returns
   */
  const fetchUpdatedSubtypeMaterial = async (
    data: CreateSubtypeMaterialDtoZodType
  ): Promise<ModelTypeMaterial> => {
    const result = await serverApi.post(`/material/subtype/update`, data, {
      parsed: true
    });
    return result;
  };

  /**
   * Создает или обновляет материал
   * @param data
   * @returns
   */
  const fetchCreateOrUpdateMaterial = async (
    data: CreateMaterialDtoZodType | FormData
  ): Promise<ModelMaterial> => {
    const result = await serverApi.post(`/material/material/`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает информацию об активных поставках материала
   * @param id
   * @returns
   */
  const fetchActiveDeliveriesInfo = async (
    id: number
  ): Promise<{
    materialId: number;
    hasActiveDeliveries: boolean;
  }> => {
    const result = await serverApi.get(
      `/material/restrictions/measurement-unit/${id}`,
      {
        parsed: true
      }
    );

    return result;
  };

  /**
   * Проверяет ограничения на изменение коэффициентов ЕИ материала
   * @param id
   * @returns
   */
  const fetchMeasurementCoefficientRestrictionsInfo = async (
    id: number
  ): Promise<IMaterialMeasurementCoefficientRestrictionsInfo> => {
    const result = await serverApi.get(
      `/material/restrictions/measurement-coefficient/${id}`,
      {
        parsed: true
      }
    );

    return result;
  };

  const fetchWorkpieceMassSettings =
    async (): Promise<IWorkpieceMassFormulasResponse> => {
      const result = await serverApi.get('/material/type-material/formulas', {
        parsed: true
      });

      return result;
    };

  return {
    fetchDeficitMaterial,
    fetchShipmentAndOrders,
    fetchMaterialById,
    fetchMaterialIncludes,
    fetchMaterialAliases,
    createMaterialAlias,
    fetchGetRelativesProductionTask,
    fetchAllTypeMaterialPagination,
    fetchUpdatedSubtypeMaterial,
    fetchCreateOrUpdateMaterial,
    fetchActiveDeliveriesInfo,
    fetchMeasurementCoefficientRestrictionsInfo,
    fetchWorkpieceMassSettings
  };
};

export default useMaterials;
