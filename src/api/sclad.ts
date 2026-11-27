import serverApi from '@/utils/api/server-api';
import type { IScladFlagsResponse } from '@/stores/interfaces/sclad';
import type {
  IRevisionMaterial,
  IObjectAdjustment,
  IRevisionHistoryRow,
  IScladAssemblyRequest,
  IScladAssemblyResponse,
  IScladNeedsByParentResponse,
  TScladRemainEntity
} from '@/api/interface/sclad.interface';
import {
  DtoNeedsByParentZodType,
  EntityTypes,
  GetRemainsDtoZodType,
  GetRevisionHistoryDtoZodType,
  IResponseRowsPagination,
  IzdType,
  ModelRemain,
  ModelRevision,
  RevisionEntityTypes,
  RevisionUpdateDtoZodType
} from '@pksep/zod-shared';

/**
 * Создает набор методов для работы с API склада.
 */
const useSclad = () => {
  /**
   * Обновляет складские остатки и возвращает актуальные строки ревизии.
   * @param data параметры обновления складского остатка
   */
  const putRemains = async (
    data: RevisionUpdateDtoZodType
  ): Promise<IResponseRowsPagination<ModelRevision> | null> => {
    // Отправляем PUT-запрос в API склада с параметрами обновляемого остатка.
    const res = await serverApi.put(`/sclad/remains`, data, {
      // Включаем парсинг ответа через общий клиент API.
      parsed: true
    });

    // Возвращаем распарсенный ответ без изменения результата запроса.
    return res;
  };

  /**
   * Потребность по родителям
   * @param {*} {
   *    type: string; cbed | detal
   *    id: number;
   * }
   * @returns
   */
  const fetchNeedsByParents = async (data: { type: IzdType; id: number }) => {
    const { id, type } = data;
    const res = await serverApi.get(`/sclad/needs-by-parents/${type}/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает индикаторы меню склада
   */
  const fetchMenuIndicators = async (): Promise<IScladFlagsResponse | null> => {
    const res = await serverApi.get(`/sclad/flags`, {
      parsed: true
    });

    return res;
  };

  /** Загружает компоненты для комплектации сборки на план. */
  const fetchComplitAssembly = async (
    data: IScladAssemblyRequest
  ): Promise<IScladAssemblyResponse> => {
    // Сохраняем прежние параметры маршрута и порядок частей ответа.
    const result = await serverApi.get(
      `/sclad/complitass/${data.id}/${data.type_izd}`,
      { parsed: true }
    );

    return result;
  };

  /** Возвращает остатки выбранного типа сущности. */
  const fetchRemains = async (
    entityType: EntityTypes
  ): Promise<TScladRemainEntity[] | null> => {
    // Сервер выбирает соответствующий складской справочник.
    const result = await serverApi.get(`/sclad/remains/${entityType}`, {
      parsed: true
    });

    return result;
  };

  /** Загружает страницу остатков склада. */
  const fetchRemainsPagination = async (
    dto: GetRemainsDtoZodType
  ): Promise<IResponseRowsPagination<ModelRemain>> => {
    // Передаём исходные фильтры и номер страницы.
    const result = await serverApi.post('/sclad/remains', dto, {
      parsed: true
    });

    return result;
  };

  /** Загружает страницу истории ревизии. */
  const fetchHistoryRevision = async (
    data: GetRevisionHistoryDtoZodType
  ): Promise<IResponseRowsPagination<ModelRevision>> => {
    // Сервер сохраняет поиск и фильтр сущности в прежнем DTO.
    const result = await serverApi.post('/sclad/revision/', data, {
      parsed: true
    });

    return result;
  };

  /** Рассчитывает потребность выбранной сущности у родителя. */
  const fetchNeedsByParent = async (
    data: DtoNeedsByParentZodType
  ): Promise<IScladNeedsByParentResponse> => {
    // Используем существующий POST-маршрут для одного родителя.
    const result = await serverApi.post('/sclad/needs_by_parent/', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает последние изменения текущего сотрудника по всем типам объектов. */
  const getMyRevisions = (): Promise<
    IResponseRowsPagination<IRevisionHistoryRow>
  > => serverApi.get('/sclad/revision/mine', { parsed: true });

  /** Для материала доступны алиасы и единицы, для остальных объектов берём карточку со склада. */
  const getRevisionObject = async (
    entityType: RevisionEntityTypes,
    id: number
  ): Promise<IRevisionMaterial> => {
    if (entityType === RevisionEntityTypes.material) {
      return serverApi.get(`/sclad/revision/materials/${id}`, { parsed: true });
    }

    const { rows } = await fetchRemainsPagination({
      entityType,
      entityId: id,
      page: 0,
      searchString: ''
    });
    const item = rows[0];
    if (!item) throw new Error('Объект не найден или в архиве');

    return {
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      reserved: item.in_kit ?? 0,
      aliases: [],
      photo: item.ava_path || null,
      type: item.designation || null,
      subtype: null,
      baseUnit: 'шт.'
    };
  };

  /** Проверяет остаток и проводит операцию на складе. */
  const adjustObject = (operation: IObjectAdjustment): Promise<number> =>
    serverApi.post('/sclad/revision/objects', operation, { parsed: true });

  return {
    getMyRevisions,
    getRevisionObject,
    adjustObject,
    putRemains,
    fetchNeedsByParents,
    fetchMenuIndicators,
    fetchComplitAssembly,
    fetchRemains,
    fetchRemainsPagination,
    fetchHistoryRevision,
    fetchNeedsByParent
  };
};

export default useSclad;
