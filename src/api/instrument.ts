import serverApi from '@/utils/api/server-api';
import type {
  IArchivedNameInstrument,
  IInstrumentApi,
  TCreateNameInstrumentPayload,
  TInstrumentPaginationRequest,
  TUpdateNameInstrumentPayload
} from '@/api/interface/instrument.interface';
import {
  CheckNameInstrumentUniqueDtoZodType,
  CreateInstrumentDtoType,
  CreatePTInstrumentDtoType,
  IGetArchiveEntities,
  InstrumentPaginationDtoType,
  IPaginationReturnData,
  ModelInstrument,
  ModelNameInstrument,
  ModelPInstrument,
  UpdatePTInstrumentDtoType,
  UpdateTInstrumentDtoType
} from '@pksep/zod-shared';

/** Создаёт клиент существующих серверных маршрутов инструмента. */
const useInstrument = (): IInstrumentApi => {
  /** Нормализует параметры пагинации инструмента для API. */
  const normalizePaginationRequest = (
    data: TInstrumentPaginationRequest
  ): InstrumentPaginationDtoType => {
    // Копируем параметры, чтобы не изменять объект состояния таблицы.
    const requestData = {
      ...data,
      instance_type: data.instans ?? data.instance_type ?? 0
    };

    // Удаляем UI-поле перед отправкой на backend.
    delete requestData.instans;

    // Возвращаем канонические параметры API.
    return requestData;
  };

  /** Загружает страницу типов инструмента и оснастки. */
  const fetchTypeInstrumentPagination = async (
    data: TInstrumentPaginationRequest
  ): Promise<IPaginationReturnData<ModelInstrument>> => {
    // Нормализуем параметры таблицы перед запросом.
    const requestData = normalizePaginationRequest(data);
    // Загружаем страницу типов напрямую через API.
    const response = await serverApi.post(
      `/instrument/type/pagination`,
      requestData,
      { parsed: true }
    );

    // Возвращаем строки и count вызывающему компоненту.
    return response;
  };

  /** Загружает страницу подтипов инструмента и оснастки. */
  const fetchSubtypeInstrumentPagination = async (
    data: TInstrumentPaginationRequest
  ): Promise<IPaginationReturnData<ModelPInstrument>> => {
    // Нормализуем параметры таблицы перед запросом.
    const requestData = normalizePaginationRequest(data);
    // Загружаем страницу подтипов напрямую через API.
    const response = await serverApi.post(
      `/instrument/subtype/pagination`,
      requestData,
      { parsed: true }
    );

    // Возвращаем строки и count вызывающему компоненту.
    return response;
  };

  /** Возвращает тип инструмента по идентификатору. */
  const fetchOneInstrumentType = async (
    id: number
  ): Promise<ModelInstrument> => {
    // Запрашиваем выбранный тип напрямую через API.
    const response = await serverApi.get(`/instrument/type/${id}`, {
      parsed: true
    });

    // Возвращаем выбранный тип вызывающему компоненту.
    return response;
  };

  /** Возвращает подтип инструмента по идентификатору. */
  const fetchOneInstrumentSubtype = async (
    id: number
  ): Promise<ModelPInstrument> => {
    // Запрашиваем выбранный подтип напрямую через API.
    const response = await serverApi.get(`/instrument/pt/${id}`, {
      parsed: true
    });

    // Возвращаем выбранный подтип вызывающему компоненту.
    return response;
  };

  /** Создаёт новый тип инструмента или оснастки. */
  const fetchCreateInstrumentType = async (
    data: CreateInstrumentDtoType
  ): Promise<ModelInstrument> => {
    // Отправляем данные нового типа напрямую в API.
    const response = await serverApi.post(`/instrument`, data, {
      parsed: true
    });

    // Возвращаем созданный тип для локального списка страницы.
    return response;
  };

  /** Обновляет тип инструмента или оснастки. */
  const fetchUpdateInstrumentType = async (
    data: UpdateTInstrumentDtoType
  ): Promise<ModelInstrument> => {
    // Отправляем изменённые данные типа напрямую в API.
    const response = await serverApi.post(`/instrument/update`, data, {
      parsed: true
    });

    // Возвращаем обновлённый тип вызывающему компоненту.
    return response;
  };

  /** Создаёт новый подтип инструмента или оснастки. */
  const fetchCreateInstrumentSubtype = async (
    data: CreatePTInstrumentDtoType
  ): Promise<ModelPInstrument> => {
    // Отправляем данные нового подтипа напрямую в API.
    const response = await serverApi.post(`/instrument/pt`, data, {
      parsed: true
    });

    // Возвращаем созданный подтип для локального списка страницы.
    return response;
  };

  /** Обновляет подтип инструмента или оснастки. */
  const fetchUpdateInstrumentSubtype = async (
    data: UpdatePTInstrumentDtoType
  ): Promise<ModelPInstrument> => {
    // Отправляем изменённые данные подтипа напрямую в API.
    const response = await serverApi.post(`/instrument/pt/update`, data, {
      parsed: true
    });

    // Возвращаем обновлённый подтип вызывающему компоненту.
    return response;
  };

  /** Перемещает тип инструмента или оснастки в архив. */
  const fetchDeleteInstrumentType = async (
    id: number
  ): Promise<ModelInstrument> => {
    // Архивируем выбранный тип напрямую через API.
    const response = await serverApi.delete(`/instrument/${id}`, {
      parsed: true
    });

    // Возвращаем результат архивирования вызывающему компоненту.
    return response;
  };

  /** Перемещает подтип инструмента или оснастки в архив. */
  const fetchDeleteInstrumentSubtype = async (
    id: number
  ): Promise<ModelPInstrument> => {
    // Архивируем выбранный подтип напрямую через API.
    const response = await serverApi.delete(`/instrument/pt/${id}`, {
      parsed: true
    });

    // Возвращаем результат архивирования вызывающему компоненту.
    return response;
  };

  /** Проверяет уникальность наименования инструмента или оснастки. */
  const fetchCheckInstrumentNameExisting = async (
    data: CheckNameInstrumentUniqueDtoZodType
  ): Promise<number> => {
    // Отправляем параметры проверки напрямую в API без сохранения в store.
    const response = await serverApi.post(`/instrument/name/unique`, data, {
      parsed: true
    });

    // Возвращаем результат проверки вызывающему компоненту.
    return response;
  };

  /** Восстанавливает инструмент или оснастку из архива. */
  const fetchUnarchiveInstrument = async (
    id: number
  ): Promise<ModelNameInstrument> => {
    // Сервер снимает архивный признак у выбранного инструмента или оснастки.
    const response = await serverApi.put(
      `/instrument/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленный инструмент вызывающему слою.
    return response;
  };

  /** Возвращает все активные типы инструмента и оснастки. */
  const fetchAllInstrumentTypes = async (): Promise<ModelInstrument[]> => {
    // Сохраняем маршрут общего справочника типов.
    const result = await serverApi.get('/instrument', { parsed: true });

    return result;
  };

  /** Проверяет существование наименования карточки инструмента. */
  const fetchCheckNameInstrument = async (name: string): Promise<number> => {
    // Пробелы удалялись перед отправкой и в прежнем действии store.
    const result = await serverApi.post(
      '/instrument/name/check',
      { name: name.trim() },
      { parsed: true }
    );

    return result;
  };

  /** Загружает страницу наименований инструмента. */
  const fetchInstrumentPagination = async (
    data: TInstrumentPaginationRequest
  ): Promise<IPaginationReturnData<ModelNameInstrument>> => {
    // Применяем ту же нормализацию фильтров, что и в других списках инструмента.
    const requestData = normalizePaginationRequest(data);
    const result = await serverApi.post(
      '/instrument/instrument/pagination',
      requestData,
      { parsed: true }
    );

    return result;
  };

  /** Возвращает все активные подтипы инструмента. */
  const fetchAllInstrumentSubtypes = async (): Promise<ModelPInstrument[]> => {
    // Сервер сохраняет фильтр активных подтипов и связи моделей.
    const result = await serverApi.get('/instrument/pt/', { parsed: true });

    return result;
  };

  /** Создаёт карточку инструмента вместе с документами. */
  const fetchCreateNameInstrument = async (
    data: TCreateNameInstrumentPayload
  ): Promise<ModelNameInstrument> => {
    // FormData передаём без преобразования, чтобы сохранить вложенные файлы.
    const result = await serverApi.post('/instrument/nameinstrument', data, {
      parsed: true
    });

    return result;
  };

  /** Возвращает карточку инструмента по идентификатору. */
  const fetchNameInstrumentById = async (
    id: number
  ): Promise<ModelNameInstrument> => {
    // Загружаем ту же модель со связанными данными.
    const result = await serverApi.get(`/instrument/name/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Обновляет карточку инструмента вместе с документами. */
  const fetchUpdateNameInstrument = async (
    data: TUpdateNameInstrumentPayload
  ): Promise<ModelNameInstrument> => {
    // Multipart-данные остаются в исходном формате для серверного interceptor.
    const result = await serverApi.post(
      '/instrument/nameinstrument/update',
      data,
      { parsed: true }
    );

    return result;
  };

  /** Перемещает карточку инструмента в архив. */
  const fetchArchiveNameInstrument = async (
    id: number
  ): Promise<ModelNameInstrument> => {
    // Архивирование выполняет существующий серверный сервис.
    const result = await serverApi.delete(`/instrument/ban/${id}`, {
      parsed: true
    });

    return result;
  };

  /** Возвращает все активные карточки инструмента. */
  const fetchAllNameInstruments = async (): Promise<ModelNameInstrument[]> => {
    // Ответ сохраняет серверные связи для фильтрации и выбора.
    const result = await serverApi.get('/instrument/nameinstrument', {
      parsed: true
    });

    return result;
  };

  /** Возвращает короткие записи архивных карточек инструмента. */
  const fetchArchivedNameInstruments = async (
    data: IGetArchiveEntities
  ): Promise<IArchivedNameInstrument[]> => {
    // Фильтр поиска передаём тому же архивному маршруту.
    const result = await serverApi.post(
      '/instrument/nameinstrument/archive/',
      data,
      { parsed: true }
    );

    return result;
  };

  return {
    fetchAllInstrumentTypes,
    fetchCheckNameInstrument,
    fetchInstrumentPagination,
    fetchAllInstrumentSubtypes,
    fetchCreateNameInstrument,
    fetchNameInstrumentById,
    fetchUpdateNameInstrument,
    fetchArchiveNameInstrument,
    fetchAllNameInstruments,
    fetchArchivedNameInstruments,
    fetchTypeInstrumentPagination,
    fetchSubtypeInstrumentPagination,
    fetchOneInstrumentType,
    fetchOneInstrumentSubtype,
    fetchCreateInstrumentType,
    fetchUpdateInstrumentType,
    fetchCreateInstrumentSubtype,
    fetchUpdateInstrumentSubtype,
    fetchDeleteInstrumentType,
    fetchDeleteInstrumentSubtype,
    fetchCheckInstrumentNameExisting,
    fetchUnarchiveInstrument
  };
};

export default useInstrument;
