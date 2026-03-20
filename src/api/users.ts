import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import serverApi from '@/utils/api/server-api';
import {
  ModelUser,
  ModelUserTableConfig,
  UpdateUserTableConfigDtoType
} from '@pksep/zod-shared';

const useUsers = () => {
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

  const fetchGetAllUsers = async (
    data: GetAllUsersDto
  ): Promise<ModelUser[] | null> => {
    // Если пользователи уже есть - возвращаем созраненный результат
    const { light = false, includeRole = false } = data;

    const result = await serverApi.get(`/users/list/${light}/${includeRole}`, {
      parsed: true
    });
    if (!result) return null;

    return result;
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

  return {
    fetchGetUsersByTypeOperation,
    fetchGetAllUsers,
    fetchGetTableConfigByUserId,
    fetchSetTableConfig
  };
};

export default useUsers;
