import serverApi from '@/utils/api/server-api';
import type {
  IEquipmentApi,
  IEquipmentTypeName,
  TArchivedEquipment
} from './interface/equipment.interface';
import {
  CheckNameUniqueEquipmentDtoZodType,
  CreateEquipmentTypeDtoType,
  EquipmentPaginationDtoType,
  IGetArchiveEntities,
  IPaginationReturnData,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  UpdateEquipmentTypeDtoType
} from '@pksep/zod-shared';

/** Собирает методы единого API справочника оборудования. */
const useEquipment = (): IEquipmentApi => {
  /**
   * Возвращает все оборудования
   * @param light
   * @returns
   */
  const fetchAllEquipment = async (
    light: boolean = false
  ): Promise<ModelEquipment[]> => {
    // Сервер выбирает полную или облегчённую форму по значению light.
    const response = serverApi.get(`/equipment/eq/all/${light}`, {
      parsed: true
    });

    return response;
  };

  /**
   * Возвращает оборудования с пагинацией
   * @param data
   * @returns
   */
  const fetchEquipmentPaginate = async (
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipment>> => {
    // Отправляем исходные фильтры и страницу серверной пагинации.
    const response = serverApi.post(`/equipment/pagination/equipment`, data, {
      parsed: true
    });

    return response;
  };

  /** Проверяет уникальность наименования типа или подтипа оборудования. */
  const fetchCheckEquipmentNameExisting = async (
    data: CheckNameUniqueEquipmentDtoZodType
  ): Promise<number> => {
    // Отправляем параметры проверки напрямую в API без сохранения в store.
    const response = await serverApi.post('/equipment/name/unique', data, {
      parsed: true
    });

    // Возвращаем результат проверки вызывающей модалке.
    return response;
  };

  /**
   * Восстанавливает оборудование из архива.
   * @param id идентификатор оборудования
   */
  const fetchUnarchiveEquipment = async (
    id: number
  ): Promise<ModelEquipment> => {
    // Сервер снимает архивный признак у выбранного оборудования.
    const response = await serverApi.put(
      `/equipment/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленное оборудование вызывающему слою.
    return response;
  };

  /** Получает страницу типов оборудования. */
  const fetchEquipmentTypePaginate = async (
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipmentType>> => {
    // Сохраняем исходный DTO для серверной пагинации и фильтрации.
    const res = serverApi.post('/equipment/pagination/type', data, {
      parsed: true
    });

    return res;
  };

  /** Получает страницу подтипов оборудования. */
  const fetchEquipmentSubtypePaginate = async (
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipmentPType>> => {
    // Передаём серверу те же фильтры, что использовал старый запрос.
    const res = serverApi.post('/equipment/pagination/subtype', data, {
      parsed: true
    });

    return res;
  };

  /** Проверяет имя одной единицы оборудования. */
  const checkEquipmentName = async (name: string): Promise<number> => {
    // Пробелы по краям убирались до отправки и сохраняют прежнюю семантику.
    const res = serverApi.post(
      '/equipment/name/check',
      { name: name.trim() },
      {
        parsed: true
      }
    );

    return res;
  };

  /** Получает все типы оборудования со связями. */
  const fetchAllEquipmentTypes = async (): Promise<ModelEquipmentType[]> => {
    // Используем действующий маршрут общего списка типов.
    const res = serverApi.get('/equipment', { parsed: true });

    return res;
  };

  /** Создаёт тип оборудования. */
  const createEquipmentType = async (
    data: IEquipmentTypeName
  ): Promise<ModelEquipmentType> => {
    // Сервер сохраняет тип и записывает действие пользователя.
    const res = serverApi.post('/equipment', data, { parsed: true });

    return res;
  };

  /** Архивирует тип оборудования. */
  const archiveEquipmentType = async (
    id: number
  ): Promise<ModelEquipmentType> => {
    // Сервер выполняет действующий сценарий архивирования типа.
    const res = serverApi.delete(`/equipment/${id}`, { parsed: true });

    return res;
  };

  /** Обновляет тип оборудования. */
  const updateEquipmentType = async (
    data: UpdateEquipmentTypeDtoType
  ): Promise<ModelEquipmentType> => {
    // Сохраняем POST-контракт маршрута обновления.
    const res = serverApi.post('/equipment/update', data, { parsed: true });

    return res;
  };

  /** Создаёт подтип оборудования. */
  const createEquipmentSubtype = async (
    data: CreateEquipmentTypeDtoType
  ): Promise<ModelEquipmentPType> => {
    // Отправляем имя и parentId без изменения DTO.
    const res = serverApi.post('/equipment/pt', data, { parsed: true });

    return res;
  };

  /** Архивирует подтип оборудования. */
  const archiveEquipmentSubtype = async (
    id: number
  ): Promise<ModelEquipmentPType> => {
    // Сервер оставляет существующие ограничения архивирования подтипа.
    const res = serverApi.delete(`/equipment/pt/${id}`, { parsed: true });

    return res;
  };

  /** Обновляет подтип оборудования. */
  const updateEquipmentSubtype = async (
    data: UpdateEquipmentTypeDtoType
  ): Promise<ModelEquipmentPType> => {
    // Обновление использует прежний POST-маршрут.
    const res = serverApi.post('/equipment/pt/update', data, {
      parsed: true
    });

    return res;
  };

  /** Получает один подтип со связанным оборудованием. */
  const fetchEquipmentSubtype = async (
    id: number
  ): Promise<ModelEquipmentPType> => {
    // Store использует связанные записи для списка оборудования подтипа.
    const res = serverApi.get(`/equipment/pt/${id}`, { parsed: true });

    return res;
  };

  /** Получает один тип оборудования. */
  const fetchEquipmentType = async (
    id: number
  ): Promise<ModelEquipmentType> => {
    // Возвращаем серверный тип без дополнительной обработки.
    const res = serverApi.get(`/equipment/type/${id}`, { parsed: true });

    return res;
  };

  /** Получает все подтипы оборудования. */
  const fetchAllEquipmentSubtypes = async (): Promise<
    ModelEquipmentPType[]
  > => {
    // Порядок списка определяет сервер, как и до миграции.
    const res = serverApi.get('/equipment/pt/', { parsed: true });

    return res;
  };

  /** Создаёт оборудование с файлами из FormData. */
  const createEquipment = async (data: FormData): Promise<ModelEquipment> => {
    // Reqi оставляет FormData без JSON-сериализации и ручного Content-Type.
    const res = serverApi.post('/equipment/eq', data, { parsed: true });

    return res;
  };

  /** Получает оборудование по идентификатору. */
  const fetchEquipment = async (id: number): Promise<ModelEquipment> => {
    // Карточка получает ответ прежнего серверного маршрута.
    const res = serverApi.get(`/equipment/eq/${id}`, { parsed: true });

    return res;
  };

  /** Получает оборудование, связанное с типом операции. */
  const fetchByTypeOperation = async (
    typeOperationId: number
  ): Promise<ModelEquipment[]> => {
    // Связи с типом операции вычисляет серверный сервис.
    const res = serverApi.get(
      `/equipment/by-type-operation/${typeOperationId}`,
      {
        parsed: true
      }
    );

    return res;
  };

  /** Получает короткий список оборудования в архиве. */
  const fetchEquipmentArchive = async (
    data: IGetArchiveEntities
  ): Promise<TArchivedEquipment[]> => {
    // Сервер возвращает для архива только id и name.
    const res = serverApi.post('/equipment/eq/archive/', data, {
      parsed: true
    });

    return res;
  };

  /** Обновляет оборудование с файлами из FormData. */
  const updateEquipment = async (data: FormData): Promise<ModelEquipment> => {
    // Multipart-форму принимает существующий FileFieldsInterceptor сервера.
    const res = serverApi.post('/equipment/eq/update', data, {
      parsed: true
    });

    return res;
  };

  /** Архивирует оборудование. */
  const archiveEquipment = async (id: number): Promise<ModelEquipment> => {
    // Сервер сохраняет текущий сценарий смены архивного статуса.
    const res = serverApi.delete(`/equipment/ban/${id}`, {
      parsed: true
    });

    return res;
  };

  // Единая точка входа используется и хранилищем, и остальными потребителями.
  return {
    fetchAllEquipment,
    fetchEquipmentPaginate,
    fetchCheckEquipmentNameExisting,
    fetchUnarchiveEquipment,
    fetchEquipmentTypePaginate,
    fetchEquipmentSubtypePaginate,
    checkEquipmentName,
    fetchAllEquipmentTypes,
    createEquipmentType,
    archiveEquipmentType,
    updateEquipmentType,
    createEquipmentSubtype,
    archiveEquipmentSubtype,
    updateEquipmentSubtype,
    fetchEquipmentSubtype,
    fetchEquipmentType,
    fetchAllEquipmentSubtypes,
    createEquipment,
    fetchEquipment,
    fetchByTypeOperation,
    fetchEquipmentArchive,
    updateEquipment,
    archiveEquipment
  };
};

export default useEquipment;
