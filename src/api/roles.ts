import serverApi from '@/utils/api/server-api';
import { ModelRole, UpdateAssetsDtoZodType } from '@pksep/zod-shared';

const useRolesApi = () => {
  /** Загружает список ролей для локального состояния компонента. */
  const fetchRoles = async (): Promise<ModelRole[]> => {
    // Запрашиваем роли напрямую через API без сохранения в store.
    const response = await serverApi.get('/roles/', {
      parsed: true
    });

    // Возвращаем список ролей вызывающему компоненту.
    return response;
  };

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
    fetchRoles,
    fetchUpdateAccessesRole
  };
};

export default useRolesApi;
