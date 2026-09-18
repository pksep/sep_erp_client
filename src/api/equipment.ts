import serverApi from '@/utils/api/server-api';
import {
  CheckNameUniqueEquipmentDtoZodType,
  EquipmentPaginationDtoType,
  IPaginationReturnData,
  ModelEquipment
} from '@pksep/zod-shared';

const useEquipment = () => {
  /**
   * Возвращает все оборудования
   * @param light
   * @returns
   */
  const fetchAllEquipment = async (
    light: boolean = false
  ): Promise<ModelEquipment[]> => {
    const response = serverApi.get(`/equipment/eq/all/${light}`, {
      parsed: true
    });

    return response;
  };

  /**
   * Возвращает оборудования с пагинацией
   * @param data
   * @returns
   */
  const fetchEquipmentPaginate = async (
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipment>> => {
    const response = serverApi.post(`/equipment/pagination/equipment`, data, {
      parsed: true
    });

    return response;
  };

  /** Проверяет уникальность наименования типа или подтипа оборудования. */
  const fetchCheckEquipmentNameExisting = async (
    data: CheckNameUniqueEquipmentDtoZodType
  ): Promise<number> => {
    // Отправляем параметры проверки напрямую в API без сохранения в store.
    const response = await serverApi.post('/equipment/name/unique', data, {
      parsed: true
    });

    // Возвращаем результат проверки вызывающей модалке.
    return response;
  };

  /**
   * Восстанавливает оборудование из архива.
   * @param id идентификатор оборудования
   */
  const fetchUnarchiveEquipment = async (
    id: number
  ): Promise<ModelEquipment> => {
    // Сервер снимает архивный признак у выбранного оборудования.
    const response = await serverApi.put(
      `/equipment/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленное оборудование вызывающему слою.
    return response;
  };

  return {
    fetchAllEquipment,
    fetchEquipmentPaginate,
    fetchCheckEquipmentNameExisting,
    fetchUnarchiveEquipment
  };
};

export default useEquipment;
