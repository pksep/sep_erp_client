import serverApi from '@/utils/api/server-api';
import type {
  IArchivedInventary,
  IInventaryApi,
  TInventaryPayload
} from '@/api/interface/inventary.interface';
import {
  CheckNameUniqueInventaryDtoZodType,
  CreatePTInventaryDtoType,
  IGetArchiveEntities,
  InventaryPaginationDtoType,
  IPaginationReturnData,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary,
  UpdateInventaryDtoType
} from '@pksep/zod-shared';

/** Создаёт клиент существующих серверных маршрутов инвентаря. */
const useInventaryApi = (): IInventaryApi => {
  /**
   * Восстанавливает инвентарь из архива.
   * @param id идентификатор инвентаря
   */
  const fetchUnarchiveInventary = async (
    id: number
  ): Promise<ModelInventary> => {
    // Сервер снимает архивный признак у выбранного инвентаря.
    const response = await serverApi.put(
      `/inventary/name/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленный инвентарь вызывающему слою.
    return response;
  };

  /** Возвращает страницу типов инвентаря. */
  const fetchInventaryTypePagination = async (
    data: InventaryPaginationDtoType
  ): Promise<IPaginationReturnData<ModelPInventary>> => {
    // Передаём фильтры и страницу прежнему серверному маршруту.
    const result = await serverApi.post('/inventary/pagination/type', data, {
      parsed: true
    });

    return result;
  };

  /** Проверяет уникальность имени типа или подтипа. */
  const fetchCheckNameExisting = async (
    data: CheckNameUniqueInventaryDtoZodType
  ): Promise<number> => {
    // Используем серверную проверку с исходным DTO.
    const result = await serverApi.post('/inventary/name/unique', data, {
      parsed: true
    });

    return result;
  };

  /** Проверяет существование имени карточки инвентаря. */
  const fetchCheckNameInventary = async (name: string): Promise<number> => {
    // Пробелы удалялись до запроса и в прежнем store.
    const result = await serverApi.post(
      '/inventary/name/check',
      { name: name.trim() },
      { parsed: true }
    );

    return result;
  };

  /** Возвращает страницу подтипов инвентаря. */
  const fetchInventarySubtypePagination = async (
    data: InventaryPaginationDtoType
  ): Promise<IPaginationReturnData<ModelPTInventary>> => {
    // Сохраняем исходные параметры пагинации.
    const result = await serverApi.post('/inventary/pagination/subtype', data, {
      parsed: true
    });

    return result;
  };

  /** Возвращает страницу карточек инвентаря. */
  const fetchInventaryPagination = async (
    data: InventaryPaginationDtoType
  ): Promise<IPaginationReturnData<ModelInventary>> => {
    // Сервер применяет фильтры и права текущего пользователя.
    const result = await serverApi.post(
      '/inventary/pagination/inventary',
      data,
      {
        parsed: true
      }
    );

    return result;
  };

  /** Возвращает все активные типы инвентаря. */
  const fetchAllInventaryTypes = async (): Promise<ModelPInventary[]> => {
    // Используем общий серверный справочник типов.
    const result = await serverApi.get('/inventary', { parsed: true });

    return result;
  };

  /** Создаёт тип инвентаря. */
  const fetchCreateInventaryType = async (
    data: Pick<UpdateInventaryDtoType, 'name'>
  ): Promise<ModelPInventary> => {
    // Передаём тот же объект, который использовал старый store.
    const result = await serverApi.post('/inventary', data, { parsed: true });

    return result;
  };

  /** Архивирует тип инвентаря вместе с подтипами. */
  const fetchDeleteInventaryType = async (
    id: number
  ): Promise<ModelPInventary> => {
    // Каскадное архивирование остаётся на сервере.
    const result = await serverApi.delete(`/inventary/${id}`, { parsed: true });

    return result;
  };

  /** Обновляет тип инвентаря. */
  const fetchUpdateInventaryType = async (
    data: UpdateInventaryDtoType
  ): Promise<ModelPInventary> => {
    // Передаём прежнее тело запроса без добавления полей.
    const result = await serverApi.put('/inventary', data, { parsed: true });

    return result;
  };

  /** Возвращает все активные подтипы инвентаря. */
  const fetchAllInventarySubtypes = async (): Promise<ModelPTInventary[]> => {
    // Список и его связи формируются сервером.
    const result = await serverApi.get('/inventary/pt/', { parsed: true });

    return result;
  };

  /** Создаёт подтип инвентаря. */
  const fetchCreateInventarySubtype = async (
    data: CreatePTInventaryDtoType
  ): Promise<ModelPTInventary> => {
    // Сохраняем прежний DTO создания подтипа.
    const result = await serverApi.post('/inventary/pt/', data, {
      parsed: true
    });

    return result;
  };

  /** Архивирует подтип инвентаря. */
  const fetchDeleteInventarySubtype = async (
    id: number
  ): Promise<ModelPTInventary> => {
    // Архивирование выполняется существующим серверным сервисом.
    const result = await serverApi.delete(`/inventary/pt/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Обновляет подтип инвентаря. */
  const fetchUpdateInventarySubtype = async (
    data: UpdateInventaryDtoType
  ): Promise<ModelPTInventary> => {
    // Передаём DTO в прежний маршрут обновления.
    const result = await serverApi.put('/inventary/pt/', data, {
      parsed: true
    });

    return result;
  };

  /** Возвращает карточку инвентаря по идентификатору. */
  const fetchInventaryById = async (id: number): Promise<ModelInventary> => {
    // Сервер возвращает связанные данные для карточки.
    const result = await serverApi.get(`/inventary/name/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Возвращает тип инвентаря по идентификатору. */
  const fetchInventaryTypeById = async (
    id: number
  ): Promise<ModelPInventary> => {
    // Используем существующий маршрут чтения типа.
    const result = await serverApi.get(`/inventary/type/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Возвращает подтип инвентаря по идентификатору. */
  const fetchInventarySubtypeById = async (
    id: number
  ): Promise<ModelPTInventary> => {
    // Используем существующий маршрут чтения подтипа.
    const result = await serverApi.get(`/inventary/pt/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Возвращает все активные карточки инвентаря. */
  const fetchAllNameInventary = async (): Promise<ModelInventary[]> => {
    // Список активных карточек формируется сервером.
    const result = await serverApi.get('/inventary/name/', { parsed: true });

    return result;
  };

  /** Возвращает короткие записи архивного инвентаря. */
  const fetchArchivedInventary = async (
    data: IGetArchiveEntities
  ): Promise<IArchivedInventary[]> => {
    // Передаём поисковую строку прежнему архивному маршруту.
    const result = await serverApi.post('/inventary/name/archive/', data, {
      parsed: true
    });

    return result;
  };

  /** Создаёт карточку инвентаря с возможными вложениями. */
  const fetchCreateInventary = async (
    data: TInventaryPayload
  ): Promise<ModelInventary> => {
    // FormData остаётся неизменённой для серверного загрузчика файлов.
    const result = await serverApi.post('/inventary/name/', data, {
      parsed: true
    });

    return result;
  };

  /** Обновляет карточку инвентаря с вложениями. */
  const fetchUpdateInventary = async (
    data: TInventaryPayload
  ): Promise<ModelInventary> => {
    // Передаём исходное тело запроса без сериализации файлов.
    const result = await serverApi.put('/inventary/name/', data, {
      parsed: true
    });

    return result;
  };

  /** Архивирует карточку инвентаря. */
  const fetchArchiveInventary = async (id: number): Promise<ModelInventary> => {
    // Сервер сохраняет действие в истории и меняет архивный статус.
    const result = await serverApi.delete(`/inventary/name/${id}`, {
      parsed: true
    });

    return result;
  };

  return {
    fetchInventaryTypePagination,
    fetchCheckNameExisting,
    fetchCheckNameInventary,
    fetchInventarySubtypePagination,
    fetchInventaryPagination,
    fetchAllInventaryTypes,
    fetchCreateInventaryType,
    fetchDeleteInventaryType,
    fetchUpdateInventaryType,
    fetchAllInventarySubtypes,
    fetchCreateInventarySubtype,
    fetchDeleteInventarySubtype,
    fetchUpdateInventarySubtype,
    fetchInventaryById,
    fetchInventaryTypeById,
    fetchInventarySubtypeById,
    fetchAllNameInventary,
    fetchArchivedInventary,
    fetchCreateInventary,
    fetchUpdateInventary,
    fetchArchiveInventary,
    fetchUnarchiveInventary
  };
};

export default useInventaryApi;
