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

  return {
    fetchGetAllUsers
  };
};

export default useUsers;
