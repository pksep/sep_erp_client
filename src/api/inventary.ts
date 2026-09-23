import serverApi from '@/utils/api/server-api';
import { ModelInventary } from '@pksep/zod-shared';

const useInventaryApi = () => {
  /**
   * Восстанавливает инвентарь из архива.
   * @param id идентификатор инвентаря
   */
  const fetchUnarchiveInventary = async (
    id: number
  ): Promise<ModelInventary> => {
    // Сервер снимает архивный признак у выбранного инвентаря.
    const response = await serverApi.put(
      `/inventary/name/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленный инвентарь вызывающему слою.
    return response;
  };

  return {
    fetchUnarchiveInventary
  };
};

export default useInventaryApi;
