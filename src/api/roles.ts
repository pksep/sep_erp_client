import serverApi from '@/utils/api/server-api';
import { UpdateAssetsDtoZodType } from '@pksep/zod-shared';

const useRolesApi = () => {
  const fetchUpdateAccessesRole = async (
    data: UpdateAssetsDtoZodType
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      await serverApi.post('/roles/accesses', data, {
        parsed: true,
        requset: {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      });

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Не удалось обновить доступы для роли.'
      };
    }
  };

  return {
    fetchUpdateAccessesRole
  };
};

export default useRolesApi;
