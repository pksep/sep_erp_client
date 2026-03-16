import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import serverApi from '@/utils/api/server-api';
import { ModelUser } from '@pksep/zod-shared';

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

  return {
    fetchGetUsersByTypeOperation,
    fetchGetAllUsers
  };
};

export default useUsers;
