import serverApi from '@/utils/api/server-api';
import type { ISettingsApi } from '@/api/interface/settings.interface';
import type { IAttrFile } from '@/stores/interfaces/settings';
import type { ModelInaction } from '@pksep/zod-shared';

/** Возвращает клиент существующих маршрутов настроек. */
const useSettingsApi = (): ISettingsApi => {
  /** Загружает доступные резервные копии. */
  const fetchDB = async (): Promise<IAttrFile[]> => {
    // Сервер сериализует дату файла в строку для таблицы настроек.
    const response = await serverApi.get('/settings/db/', { parsed: true });

    return response;
  };

  /** Запускает создание новой резервной копии. */
  const fetchAddDB = async (): Promise<boolean> => {
    // Сохраняем GET-маршрут, который уже выполняет серверное задание.
    const response = await serverApi.get('/settings/db/new/', {
      parsed: true
    });

    return response;
  };

  /** Удаляет резервную копию и читает прежнее текстовое тело ответа. */
  const fetchDropDB = async (nameDump: string): Promise<string> => {
    // Сервер возвращает пустое тело; store сохраняет текущую проверку результата.
    const response = await serverApi.delete(`/settings/db/${nameDump}`);

    return response.text();
  };

  /** Восстанавливает резервную копию на сервере. */
  const fetchLoadDb = async (
    nameDump: string,
    isUpdateDb: boolean
  ): Promise<boolean> => {
    // Флаг режима передаётся в том же сегменте пути, что и раньше.
    const response = await serverApi.put(
      `/settings/db/load/${nameDump}/${isUpdateDb}`,
      undefined,
      { parsed: true }
    );

    return response;
  };

  /** Получает значение времени бездействия. */
  const fetchInactionHors = async (): Promise<ModelInaction | null> => {
    // При отсутствии записи сервер может вернуть null.
    const response = await serverApi.get('/settings/inaction/', {
      parsed: true
    });

    return response;
  };

  /** Обновляет время бездействия и возвращает сохранённую запись. */
  const fetchChangeInaction = async (hours: number): Promise<ModelInaction> => {
    // Сохраняем PUT-маршрут и передачу часов в параметре пути.
    const response = await serverApi.put(
      `/settings/inaction/${hours}`,
      undefined,
      { parsed: true }
    );

    return response;
  };

  /** Получает поток файла резервной копии без автоматического парсинга. */
  const fetchDownloadDb = async (nameDb: string): Promise<Response> => {
    // Store читает blob из сырого Response перед запуском скачивания.
    const response = await serverApi.get(`/settings/db/download/${nameDb}`);

    return response;
  };

  // Открываем только маршруты, которые использует store настроек.
  return {
    fetchDB,
    fetchAddDB,
    fetchDropDB,
    fetchLoadDb,
    fetchInactionHors,
    fetchChangeInaction,
    fetchDownloadDb
  };
};

export default useSettingsApi;
