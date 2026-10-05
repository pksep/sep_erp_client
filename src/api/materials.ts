import serverApi from '@/utils/api/server-api';
import type {
  IMaterialAlias,
  IMaterialMeasurementCoefficientRestrictionsInfo
} from '@/api/interface/interface';
import type { IRelativesProductionTaskResponse } from '@/api/interface/relatives-production-task.interface';
import type {
  TArchivedMaterial,
  TMaterialPaginationRequest
} from '@/api/interface/material.interface';
import {
  CheckNameUniqueMaterialDtoZodType,
  CreateMaterialDtoZodType,
  type GetMaterialIncludeDtoZodType,
  IResponseRowsPagination,
  ModelMaterial,
  ModelMaterialShipmentsResponse,
  GetMaterialDeficitDtoType,
  IPaginationReturnData,
  ModelSubtypeMaterial,
  ModelTypeMaterial,
  GetMaterialsPaginateDtoZodType,
  GetMaterialsProviderPaginateDtoZodType,
  IGetArchiveEntities,
  CreateSubtypeMaterialDtoZodType,
  UpCreateTypeMaterialDtoZodType,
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
    dto: GetMaterialDeficitDtoType,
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
    light: boolean = true,
    signal?: AbortSignal
  ): Promise<ModelMaterial> => {
    const result = await serverApi.get(
      `/material/material/get/${id}/${light}`,
      {
        parsed: true,
        request: { signal }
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
      | 'searchString'
    > & {
      subTypeId?: number;
      typeId?: number;
      searchString?: string | null;
      filterByTime?: boolean | undefined;
      filterByAttention?: boolean | undefined;
      typeMaterialId?: number | null | undefined;
      subtypeMaterialId?: number | null | undefined;
    }
  ): Promise<IPaginationReturnData<ModelTypeMaterial>> => {
    // Нормализуем связанные идентификаторы без изменения исходного объекта таблицы.
    const requestData = {
      ...data,
      subtypeMaterialId: data.subTypeId ?? data.subtypeMaterialId,
      typeMaterialId: data.typeId ?? data.typeMaterialId
    };

    // Удаляем устаревшие имена полей перед отправкой API-запроса.
    delete requestData.subTypeId;
    delete requestData.typeId;

    // Загружаем страницу типов материалов с каноническими параметрами API.
    const result = await serverApi.post(
      `/material/pagination/type-material`,
      requestData,
      {
        parsed: true
      }
    );

    return result;
  };

  /** Загружает страницу подтипов материалов. */
  const fetchAllSubtypeMaterialPagination = async (
    data: Omit<
      GetMaterialsPaginateDtoZodType,
      | 'filterByTime'
      | 'filterByAttention'
      | 'typeMaterialId'
      | 'subtypeMaterialId'
      | 'searchString'
    > & {
      subTypeId?: number;
      typeId?: number;
      searchString?: string | null;
      subtypeMaterialId?: number | null;
      typeMaterialId?: number | null;
      filterByAttention?: boolean;
      filterByTime?: boolean;
    }
  ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> => {
    // Нормализуем связанные идентификаторы без изменения исходного объекта таблицы.
    const requestData = {
      ...data,
      subtypeMaterialId: data.subTypeId ?? data.subtypeMaterialId,
      typeMaterialId: data.typeId ?? data.typeMaterialId
    };

    // Удаляем устаревшие имена полей перед отправкой API-запроса.
    delete requestData.subTypeId;
    delete requestData.typeId;

    // Загружаем страницу подтипов материалов напрямую через API.
    const result = await serverApi.post(
      `/material/pagination/subtype-materials`,
      requestData,
      {
        parsed: true
      }
    );

    // Возвращаем строки и общее количество вызывающему компоненту.
    return result;
  };

  /** Возвращает тип материала по идентификатору. */
  const fetchGetOneTypeMaterial = async (
    id: number
  ): Promise<ModelTypeMaterial> => {
    // Запрашиваем выбранный тип материала напрямую через API.
    const result = await serverApi.get(`/material/materials/one/${id}`, {
      parsed: true
    });

    // Возвращаем выбранный тип материала вызывающему компоненту.
    return result;
  };

  /** Возвращает подтип материала по идентификатору. */
  const fetchGetOneSubtypeMaterial = async (
    id: number
  ): Promise<ModelSubtypeMaterial> => {
    // Запрашиваем выбранный подтип материала напрямую через API.
    const result = await serverApi.get(`/material/typematerialid/${id}`, {
      parsed: true
    });

    // Возвращаем выбранный подтип материала вызывающему компоненту.
    return result;
  };

  /** Создаёт новый тип материала. */
  const fetchCreateTypeMaterial = async (
    data: UpCreateTypeMaterialDtoZodType
  ): Promise<ModelTypeMaterial> => {
    // Отправляем данные нового типа материала напрямую в API.
    const result = await serverApi.post(`/material/type-material`, data, {
      parsed: true
    });

    // Возвращаем созданный тип материала для локального обновления страницы.
    return result;
  };

  /** Создаёт новый подтип материала. */
  const fetchCreateSubtypeMaterial = async (
    data: CreateSubtypeMaterialDtoZodType
  ): Promise<ModelSubtypeMaterial> => {
    // Отправляем данные нового подтипа материала напрямую в API.
    const result = await serverApi.post(`/material/subtype`, data, {
      parsed: true
    });

    // Возвращаем созданный подтип материала для локального обновления страницы.
    return result;
  };

  /** Обновляет существующий тип материала. */
  const fetchUpdateTypeMaterial = async (
    data: UpCreateTypeMaterialDtoZodType
  ): Promise<ModelTypeMaterial> => {
    // Отправляем изменённые данные типа материала напрямую в API.
    const result = await serverApi.post(
      `/material/type-material/update`,
      data,
      {
        parsed: true
      }
    );

    // Возвращаем обновлённый тип материала для локального состояния страницы.
    return result;
  };

  /** Перемещает тип материала в архив. */
  const fetchDeleteTypeMaterial = async (
    id: number
  ): Promise<ModelTypeMaterial> => {
    // Архивируем выбранный тип материала напрямую через API.
    const result = await serverApi.delete(`/material/type-material/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Перемещает подтип материала в архив. */
  const fetchDeleteSubtypeMaterial = async (
    id: number
  ): Promise<ModelSubtypeMaterial> => {
    // Архивируем выбранный подтип материала напрямую через API.
    const result = await serverApi.delete(`/material/subtype/${id}`, {
      parsed: true
    });

    return result;
  };

  /**
   * Обновляет подтип материала
   * @param data
   * @returns
   */
  const fetchUpdatedSubtypeMaterial = async (
    data: CreateSubtypeMaterialDtoZodType
  ): Promise<ModelSubtypeMaterial> => {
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
   * Восстанавливает материал из архива.
   * @param id идентификатор материала
   */
  const fetchUnarchiveMaterial = async (id: number): Promise<ModelMaterial> => {
    // Сервер снимает архивный признак у выбранного материала.
    const result = await serverApi.put(
      `/material/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленный материал вызывающему слою.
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

  /** Проверяет уникальность наименования типа или подтипа материала. */
  const fetchCheckMaterialNameExisting = async (
    data: CheckNameUniqueMaterialDtoZodType
  ): Promise<number> => {
    // Отправляем параметры проверки напрямую в API без сохранения в store.
    const result = await serverApi.post('/material/name/unique', data, {
      parsed: true
    });

    // Возвращаем результат проверки вызывающей модалке.
    return result;
  };

  /** Проверяет имя материала после удаления пробелов по краям. */
  const fetchCheckMaterialName = async (name: string): Promise<number> => {
    // Сохраняем прежнюю нормализацию имени в теле запроса.
    const result = await serverApi.post(
      '/material/name/check',
      {
        name: name.trim()
      },
      { parsed: true }
    );

    return result;
  };

  /** Загружает все активные типы материалов. */
  const fetchAllTypeMaterials = async (): Promise<ModelTypeMaterial[]> => {
    // Сервер формирует полный список для справочника.
    const result = await serverApi.get('/material/type-material', {
      parsed: true
    });

    return result;
  };

  /** Загружает подтипы материалов по инстансу. */
  const fetchAllSubtypeMaterials = async (
    instans: string
  ): Promise<ModelSubtypeMaterial[]> => {
    // Сохраняем прежний параметр маршрута без преобразования.
    const result = await serverApi.get(
      `/material/subtype-material/${instans}`,
      { parsed: true }
    );

    return result;
  };

  /** Архивирует материал и возвращает серверную карточку. */
  const fetchArchiveMaterial = async (id: number): Promise<ModelMaterial> => {
    // Локальное удаление из списка выполняет store после ответа.
    const result = await serverApi.delete(`/material/ban/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Загружает страницу материалов с текущими фильтрами. */
  const fetchMaterialPagination = async (
    data: TMaterialPaginationRequest
  ): Promise<IPaginationReturnData<ModelMaterial>> => {
    // Передаём уже подготовленный store DTO без дополнительной нормализации.
    const result = await serverApi.post('/material/material/pagination', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает страницу материалов для выбранного поставщика. */
  const fetchMaterialsProviderPagination = async (
    data: GetMaterialsProviderPaginateDtoZodType
  ): Promise<IPaginationReturnData<ModelMaterial>> => {
    // Сохраняем прежний серверный маршрут поставщиков.
    const result = await serverApi.post(
      '/material/pagination/materials-provider',
      data,
      { parsed: true }
    );

    return result;
  };

  /** Загружает страницу типов материалов поставщика. */
  const fetchTypeMaterialsProviderPagination = async (
    data: GetMaterialsProviderPaginateDtoZodType
  ): Promise<IPaginationReturnData<ModelTypeMaterial>> => {
    // Сервер применяет фильтр по поставщику.
    const result = await serverApi.post(
      '/material/pagination/typematerials-provider',
      data,
      { parsed: true }
    );

    return result;
  };

  /** Загружает страницу подтипов материалов поставщика. */
  const fetchSubtypeMaterialsProviderPagination = async (
    data: GetMaterialsProviderPaginateDtoZodType
  ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> => {
    // Сервер применяет тот же DTO к подтипам.
    const result = await serverApi.post(
      '/material/pagination/subtypematerials-provider',
      data,
      { parsed: true }
    );

    return result;
  };

  /** Загружает короткие записи архивных материалов. */
  const fetchArchivedMaterials = async (
    data: IGetArchiveEntities
  ): Promise<TArchivedMaterial[]> => {
    // Поиск по имени и алиасам остаётся на сервере.
    const result = await serverApi.post('/material/material/archive/', data, {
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
    fetchAllSubtypeMaterialPagination,
    fetchGetOneTypeMaterial,
    fetchGetOneSubtypeMaterial,
    fetchCreateTypeMaterial,
    fetchCreateSubtypeMaterial,
    fetchUpdateTypeMaterial,
    fetchDeleteTypeMaterial,
    fetchDeleteSubtypeMaterial,
    fetchUpdatedSubtypeMaterial,
    fetchCreateOrUpdateMaterial,
    fetchUnarchiveMaterial,
    fetchActiveDeliveriesInfo,
    fetchMeasurementCoefficientRestrictionsInfo,
    fetchWorkpieceMassSettings,
    fetchCheckMaterialNameExisting,
    fetchCheckMaterialName,
    fetchAllTypeMaterials,
    fetchAllSubtypeMaterials,
    fetchArchiveMaterial,
    fetchMaterialPagination,
    fetchMaterialsProviderPagination,
    fetchTypeMaterialsProviderPagination,
    fetchSubtypeMaterialsProviderPagination,
    fetchArchivedMaterials
  };
};

export default useMaterials;
