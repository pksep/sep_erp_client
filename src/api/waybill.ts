import { ApiFetchError } from '@/utils/api/error-interceptor';
import serverApi from '@/utils/api/server-api';
import { API_ERROR_MESSAGES } from '@/utils/constants/api-error-messages';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { isHttpError } from '@pksep/reqi';
import {
  CreateWaybillDtoZodType,
  IPaginationReturnData,
  ModelWaybill,
  ProductionOperationType,
  QueueResponseType,
  UpdateWaybillDto
} from '@pksep/zod-shared';
import type {
  ISupplierInvoiceRecognition,
  IWaybillApi,
  IWaybillByStockOrder,
  IWaybillPaginationRequest
} from '@/api/interface/waybill.interface';

/** Создаёт клиент существующих маршрутов накладных. */
const useWaybill = (): IWaybillApi => {
  /**
   * Возвращает набор приходов
   * @param data
   * @returns
   */
  const fetchWaybills = async (
    data: IWaybillPaginationRequest
  ): Promise<IPaginationReturnData<ModelWaybill>> => {
    // Передаём фильтры и страницу существующему серверному маршруту.
    const res = await serverApi.post(`/waybill/pagination`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает накладные, связанные с заказом склада.
   * @param stockOrderId Идентификатор заказа склада.
   * @param stockType Тип складского заказа.
   */
  const fetchWaybillsByStockOrder = async (
    stockOrderId: number,
    stockType: ProductionOperationType = ProductionOperationType.assembly
  ): Promise<IWaybillByStockOrder[] | null> => {
    // Запрашиваем накладные для выбранного заказа и его типа.
    const result = await serverApi.get(
      `/waybill/getByStockOrder/${stockOrderId}/${stockType}`,
      {
        parsed: true
      }
    );

    // Возвращаем серверный ответ без дополнительной нормализации.
    return result;
  };

  /** Загружает накладную по идентификатору. */
  const fetchWaybillById = async (id: number): Promise<ModelWaybill | null> => {
    // Сервер возвращает null, если запись отсутствует.
    const result = await serverApi.get(`/waybill/${id}`, { parsed: true });

    return result;
  };

  /** Создаёт накладную через очередь и загружает её полную карточку. */
  const createWaybill = async (
    dto: CreateWaybillDtoZodType
  ): Promise<ModelWaybill | null> => {
    // Сохраняем существующий маршрут очереди и исходный DTO создания.
    const result = await serverApi.post<QueueResponseType<ModelWaybill>>(
      '/waybill/create',
      dto,
      { parsed: true }
    );

    // Для чтения карточки нужен JSON-ответ очереди, а не другой формат HTTP-клиента.
    if (typeof result !== 'object' || result === null || !('data' in result)) {
      throw new TypeError('Неверный ответ при создании накладной');
    }

    // Модалка получает полную карточку после завершения создания, как раньше.
    return fetchWaybillById(result.data.id);
  };

  /** Обновляет поля и вложения накладной. */
  const updateWaybill = async (
    dto: UpdateWaybillDto
  ): Promise<ModelWaybill> => {
    // Сохраняем PUT-маршрут и прежний DTO обновления.
    const result = await serverApi.put('/waybill/update', dto, {
      parsed: true
    });

    return result;
  };

  /** Возвращает последнюю созданную накладную. */
  const fetchLastWaybill = async (): Promise<ModelWaybill | null> => {
    // Сервер сам управляет кешем последней накладной.
    const result = await serverApi.get('/waybill/last', { parsed: true });

    return result;
  };

  /** Распознаёт один документ для заполнения черновика прихода. */
  const recognizeSupplierInvoice = async (
    document: File
  ): Promise<ISupplierInvoiceRecognition> => {
    const data = new FormData();
    data.append('document', document);

    const result = await serverApi
      .post<ISupplierInvoiceRecognition>(
        '/waybill/recognize-supplier-invoice',
        data,
        {
          parsed: true
        }
      )
      .catch((error: unknown): never => {
        if (isAbortError(error)) throw error;

        // POST передаёт файл для анализа, поэтому потеря ответа допускает повтор.
        let message = 'Не удалось распознать документ. Попробуйте ещё раз.';
        if (error instanceof ApiFetchError) {
          message = API_ERROR_MESSAGES.NETWORK_ERROR;
        } else if (isHttpError(error)) {
          switch (error.status) {
            case 408:
            case 504:
              message =
                'Истекло время ожидания распознавания. Попробуйте ещё раз.';
              break;
            case 413:
              message =
                'Файл слишком большой для распознавания. Выберите файл меньшего размера.';
              break;
            case 503:
              message = 'Распознавание временно недоступно. Попробуйте позже.';
              break;
            default:
              if (error.status < 500) throw error;
          }
        }

        throw new Error(message, { cause: error });
      });
    if (
      typeof result !== 'object' ||
      result === null ||
      !('positions' in result) ||
      !Array.isArray(result.positions)
    ) {
      throw new TypeError('Не удалось получить позиции из документа');
    }

    return result;
  };

  // Публикуем методы для существующих потребителей API.
  return {
    fetchWaybills,
    fetchWaybillsByStockOrder,
    fetchWaybillById,
    createWaybill,
    updateWaybill,
    fetchLastWaybill,
    recognizeSupplierInvoice
  };
};

export default useWaybill;
