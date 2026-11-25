import serverApi from '@/utils/api/server-api';
import type { IScladFlagsResponse } from '@/stores/interfaces/sclad';
import type {
  IRevisionMaterial,
  IMaterialAdjustment,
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

  // Экспортируем методы склада единым объектом по паттерну остальных API-модулей.
  /** Загружает последние изменения материалов текущего сотрудника. */
  const getMyMaterialRevisions = (): Promise<
    IResponseRowsPagination<ModelRevision>
  > => serverApi.get('/sclad/revision/materials/mine', { parsed: true });

  const getRevisionMaterial = (id: number): Promise<IRevisionMaterial> =>
    serverApi.get(`/sclad/revision/materials/${id}`, { parsed: true });

  const adjustMaterial = (operation: IMaterialAdjustment): Promise<number> =>
    serverApi.post('/sclad/revision/materials', operation, { parsed: true });

  return {
    getMyMaterialRevisions,
    getRevisionMaterial,
    adjustMaterial,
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
