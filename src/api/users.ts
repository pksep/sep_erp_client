import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import serverApi from '@/utils/api/server-api';
import {
  GetOneUserDtoType,
  ModelUser,
  ModelUserTableConfig,
  UpdateUserTableConfigDtoType
} from '@pksep/zod-shared';

const useUsers = () => {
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

  return {
    fetchGetAllUsers,
    fetchGetTableConfigByUserId,
    fetchSetTableConfig,
    fetchGetUserById,
    fetchGetUsersByTypeOperation
  };
};

export default useUsers;
