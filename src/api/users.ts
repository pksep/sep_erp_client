import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import serverApi from '@/utils/api/server-api';
import { ModelUser } from '@pksep/zod-shared';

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
  const fetchGetUserById = async (id: number): Promise<ModelUser> => {
    const response = await serverApi.get(`/users/${id}`, {
      parsed: true
    });

    return response;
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
    fetchGetUserById,
    fetchGetUsersByTypeOperation
  };
};

export default useUsers;
