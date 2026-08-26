import serverApi from '@/utils/api/server-api';
import { ModelEdizm, ModelTypeEdizm } from '@pksep/zod-shared';

const useMesaruments = () => {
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

  return {
    getAllMesaruments,
    getAllTypeMesaruments
  };
};

export default useMesaruments;
