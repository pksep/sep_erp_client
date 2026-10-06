import serverApi from '@/utils/api/server-api';
import type {
  IDeficitApi,
  IDeficitMaterialShipment,
  IDeficitShipmentMaterial,
  IDeficitShipmentMaterialsRequest,
  TDeficitMaterialParent,
  TDeficitUpdateResult
} from '@/api/interface/deficit.interface';
import type { ModelDeficit } from '@pksep/zod-shared';

/** Создаёт клиент существующих серверных маршрутов дефицита. */
const useDeficitApi = (): IDeficitApi => {
  /** Загружает текущую таблицу настроек дефицита. */
  const fetchDeficit = async (): Promise<ModelDeficit[]> => {
    // Сервер возвращает массив записей; store использует первую.
    const result = await serverApi.get('/deficits/table_deficit', {
      parsed: true
    });

    return result;
  };

  /** Сохраняет минимальный и рекомендуемый остаток. */
  const updateDeficit = async (
    data: ModelDeficit
  ): Promise<TDeficitUpdateResult> => {
    // Передаём те же поля прежнему серверному маршруту.
    const result = await serverApi.post('/deficits/table_deficit', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает материалы из спецификации выбранного заказа. */
  const fetchMaterialToShipments = async (
    data: IDeficitShipmentMaterialsRequest
  ): Promise<IDeficitShipmentMaterial[]> => {
    // Сохраняем идентификатор заказа и его тип в пути.
    const result = await serverApi.get(
      `/deficits/materials/shipments/${data.id}/${data.type}`,
      { parsed: true }
    );

    return result;
  };

  /** Загружает заказы, в которых участвует материал. */
  const getShipmentsForOneMaterial = async (
    id: number
  ): Promise<IDeficitMaterialShipment[]> => {
    // Сервер рассчитывает количество материала по заказам.
    const result = await serverApi.get(
      `/deficits/materialonecshipments/${id}`,
      { parsed: true }
    );

    return result;
  };

  /** Загружает родителей материала и число его поставщиков. */
  const fetchMaterialParents = async (
    id: number
  ): Promise<TDeficitMaterialParent[]> => {
    // Сохраняем ответ сервера в исходном порядке строк.
    const result = await serverApi.get(`/deficits/materialparents/${id}`, {
      parsed: true
    });

    return result;
  };

  // Публикуем только маршруты, которые использует deficit store.
  return {
    fetchDeficit,
    updateDeficit,
    fetchMaterialToShipments,
    getShipmentsForOneMaterial,
    fetchMaterialParents
  };
};

export default useDeficitApi;
