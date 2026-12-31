import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import serverApi from '@/utils/api/server-api';
import type { ActiveErpCardSelection } from './interface/active-erp-card';
import {
  GetUsersDto,
  GetOneUserDtoType,
  IPaginationReturnData,
  ModelUser,
  ModelUserTableConfig,
  UpdateUserTableConfigDtoType
} from '@pksep/zod-shared';
import { IGetArchiveEntities } from '@pksep/zod-shared';

const useUsers = () => {
  /** Загружает архивных сотрудников без изменения общего справочника. */
  const fetchArchivedUsers = async (
    dto: IGetArchiveEntities
  ): Promise<ModelUser[]> => {
    // Сохраняем исходный маршрут и параметры поиска архива.
    const response = await serverApi.post<ModelUser[]>('/users/archive/', dto, {
      parsed: true
    });

    // Архив возвращает JSON-массив; пустой ответ сохраняет прежний null-контракт.
    return Array.isArray(response) ? response : null;
  };
  /**
   * Возвзращает всех пользователей
   * @param dto
   * @returns
   */
  const fetchGetAllUsers = async (
    dto: GetAllUsersDto
  ): Promise<ModelUser[]> => {
    // Если пользователи уже есть - возвращаем созраненный результат
    const { light = false, includeRole = false } = dto;
    const response = await serverApi.get(
      `/users/list/${light}/${includeRole}`,
      {
        parsed: true
      }
    );

    return response;
  };

  /**
   * Возвращает страницу пользователей для таблицы выбора.
   * @param dto Параметры пагинации и фильтрации пользователей.
   */
  const fetchGetAllUsersPagination = async (
    dto: GetUsersDto
  ): Promise<IPaginationReturnData<ModelUser> | null> => {
    // Запрашиваем страницу пользователей без сохранения результата в store.
    const response = await serverApi.post(`/users/pagination/all`, dto, {
      parsed: true
    });

    // Нормализуем пустой ответ для обработки ошибки вызывающим компонентом.
    return response || null;
  };

  /**
   * Возвращает пользователя по id
   * @param id
   * @returns
   */
  const fetchGetUserById = async (
    data: GetOneUserDtoType
  ): Promise<ModelUser> => {
    const response = await serverApi.post(`/users/one`, data, {
      parsed: true
    });

    return response;
  };

  /**
   * Возвращает конфиг таблиц для пользователя
   * @param id
   * @returns
   */
  const fetchGetTableConfigByUserId = async (
    id: number
  ): Promise<ModelUserTableConfig> => {
    const result = await serverApi.get(`/users/get/table/config/${id}`, {
      parsed: true
    });
    return result;
  };

  /**
   * Изменяет конфиг таблиц для пользователя
   * @param data
   * @returns
   */
  const fetchSetTableConfig = async (
    data: UpdateUserTableConfigDtoType
  ): Promise<boolean> => {
    const result = await serverApi.post(`/users/set/table/config`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает пользователей прикрепленных к типу операций
   * @param typeOperationId
   * @returns
   */
  const fetchGetUsersByTypeOperation = async (
    typeOperationId: number
  ): Promise<ModelUser[]> => {
    const result = await serverApi.get(
      `/users/by-type-operation/${typeOperationId}`,
      {
        parsed: true
      }
    );
    return result;
  };

  /**
   * Восстанавливает пользователя из архива.
   * @param id идентификатор пользователя
   */
  const fetchUnarchiveUser = async (id: number): Promise<ModelUser> => {
    // Сервер снимает архивный признак у выбранного пользователя.
    const result = await serverApi.put(
      `/users/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленного пользователя вызывающему слою.
    return result;
  };

  /** Запоминает текущую карточку только для авторизованного сотрудника. */
  const selectActiveCard = async (
    selection: ActiveErpCardSelection,
    signal: AbortSignal
  ): Promise<void> => {
    // Окно закрывает только собственный выбор.
    const reply = await serverApi.put<{ selected: boolean }>(
      '/users/me/active-card',
      selection,
      { parsed: true, request: { signal, keepalive: !selection.card } }
    );

    if (
      !reply ||
      typeof reply !== 'object' ||
      !('selected' in reply) ||
      reply.selected !== Boolean(selection.card)
    )
      throw new Error('СЭП не подтвердила выбор карточки.');
  };

  return {
    selectActiveCard,
    fetchArchivedUsers,
    fetchGetAllUsers,
    fetchGetAllUsersPagination,
    fetchGetTableConfigByUserId,
    fetchSetTableConfig,
    fetchGetUserById,
    fetchGetUsersByTypeOperation,
    fetchUnarchiveUser
  };
};

export default useUsers;
