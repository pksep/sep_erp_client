import serverApi from '@/utils/api/server-api';
import type { IMeasurementsApi } from '@/api/interface/measurments.interface';
import type {
  CreateEdizmDtoZodType,
  ModelEdizm,
  ModelTypeEdizm,
  UpdateEdizmDtoZodType
} from '@pksep/zod-shared';

/** Возвращает клиент существующих запросов единиц измерения. */
const useMesaruments = (): IMeasurementsApi => {
  /**
   * Загружает все единицы измерения.
   * @returns Список единиц измерения.
   */
  const getAllMesaruments = async (): Promise<ModelEdizm[]> => {
    // Получаем единицы измерения через единый HTTP-клиент приложения.
    const result = serverApi.get('/settings/edizm', {
      parsed: true
    });

    // Возвращаем полученные данные вызывающему store.
    return result;
  };

  /**
   * Загружает типы единиц измерения.
   * @returns Список типов единиц измерения.
   */
  const getAllTypeMesaruments = async (): Promise<ModelTypeEdizm[]> => {
    // Получаем типы единиц измерения через единый HTTP-клиент приложения.
    const result = serverApi.get('/settings/typeedizm', {
      parsed: true
    });

    // Возвращаем полученные данные вызывающему store.
    return result;
  };

  /** Создаёт единицу измерения с прежним составом полей. */
  const createEdizm = async (
    data: CreateEdizmDtoZodType
  ): Promise<ModelEdizm> => {
    // Сервер проверяет название, сокращение и целочисленный ID типа.
    const response = await serverApi.post(
      '/settings/edizm',
      {
        name: data.name,
        short_name: data.short_name,
        typeEdizmId: data.typeEdizmId
      },
      { parsed: true }
    );

    return response;
  };

  /** Вызывает прежний маршрут удаления единицы измерения. */
  const removeEdizm = async (id: number): Promise<Response> => {
    // Сырой ответ сохраняет проверку успешного запроса в store.
    const response = await serverApi.delete(`/settings/edizm/${id}`);

    return response;
  };

  /** Обновляет название и сокращение единицы измерения. */
  const updateEdizm = async (
    data: UpdateEdizmDtoZodType
  ): Promise<ModelEdizm> => {
    // Сохраняем POST-маршрут и три поля прежнего DTO.
    const response = await serverApi.post(
      '/settings/edizm/update',
      { id: data.id, name: data.name, short_name: data.short_name },
      { parsed: true }
    );

    return response;
  };

  // Публикуем чтение и изменения через общий API-клиент.
  return {
    getAllMesaruments,
    getAllTypeMesaruments,
    createEdizm,
    removeEdizm,
    updateEdizm
  };
};

export default useMesaruments;
