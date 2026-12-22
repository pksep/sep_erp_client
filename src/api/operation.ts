import serverApi from '@/utils/api/server-api';
import {
  CheckNameUniqueOperationDtoZodType,
  GetTypeOperationByIdDtoType,
  ITypeOperationInWork,
  ModelOperation,
  ModelTypeOperation,
  ProductionOperationType,
  StockOrderType
} from '@pksep/zod-shared';
import {
  ICreateTypeOperationRequest,
  IUpdateTypeOperationRequest
} from './interface/operation.interface';

const useOperation = () => {
  /**
   * Возвращает массив типов операций
   * @param light
   * @returns
   */
  const getAllTypeOperations = async (
    light = false
  ): Promise<ModelTypeOperation[]> => {
    const res = await serverApi.get(`/operation/typeoperation/${light}`, {
      parsed: true
    });

    return res;
  };

  /** Проверяет уникальность наименования технологической операции. */
  const fetchCheckOperationNameExisting = async (
    data: CheckNameUniqueOperationDtoZodType
  ): Promise<number> => {
    // Отправляем параметры проверки напрямую в API без сохранения в store.
    const response = await serverApi.post('/operation/name/unique', data, {
      parsed: true
    });

    // Возвращаем идентификатор найденной операции вызывающей модалке.
    return response;
  };

  /** Создаёт новый тип технологической операции. */
  const fetchCreateTypeOperation = async (
    data: ICreateTypeOperationRequest
  ): Promise<ModelTypeOperation> => {
    // Отправляем данные нового типа операции напрямую в API.
    const response = await serverApi.post(`/operation/typeoperation`, data, {
      parsed: true
    });

    // Возвращаем созданный тип операции вызывающему компоненту.
    return response;
  };

  /** Обновляет существующий тип технологической операции. */
  const fetchUpdateTypeOperation = async (
    data: IUpdateTypeOperationRequest
  ): Promise<ModelTypeOperation> => {
    // Отправляем актуальные данные типа операции напрямую в API.
    const response = await serverApi.post(
      `/operation/typeoperation/update`,
      data,
      {
        parsed: true
      }
    );

    // Возвращаем обновлённый тип операции вызывающему компоненту.
    return response;
  };

  /** Перемещает тип технологической операции в архив. */
  const fetchDeleteTypeOperation = async (
    id: number
  ): Promise<ModelTypeOperation> => {
    // Отправляем запрос архивирования выбранного типа операции.
    const response = await serverApi.delete(`/operation/typeoperation/${id}`, {
      parsed: true
    });

    // Возвращаем архивированный тип операции вызывающему компоненту.
    return response;
  };

  /**
   * Возвращает операцию по id
   * @param id
   * @param view Состав ответа для карточки операции
   * @returns
   */
  const fetchOneOperationById = async (
    id: number,
    view?: 'card'
  ): Promise<ModelOperation> => {
    const suffix = view === 'card' ? '?view=card' : '';
    const res = await serverApi.get(`/operation/operation/get/${id}${suffix}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Создает новую операцию и возвращает ее
   * @param data
   * @returns
   */
  const createOperation = async (
    data: FormData
  ): Promise<ModelOperation | null> => {
    const result = await serverApi.post(`/operation/operation`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Обновляет операцию
   * @param data
   * @returns
   */
  const updateOperation = async (
    data: FormData
  ): Promise<ModelOperation | null> => {
    const result = await serverApi.post(`/operation/operation/update`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Перемещает операцию в архив
   */
  const fetchBanOperation = async (id: number): Promise<number> => {
    // Сервер возвращает id архивированной операции.
    const res = await serverApi.delete(`/operation/operation/${id}`, {
      parsed: true
    });

    // Передаём id вызывающему store для проверки успешного ответа.
    return res;
  };

  /**
   * Возвращает типы операции по типу работ (металлообработка | сборка)
   * @param type
   */
  const fetchGetAllTypeOperationsStatic = async (
    type: StockOrderType | ProductionOperationType
  ): Promise<ITypeOperationInWork[]> => {
    // Сохраняем значение, переданное существующими экранами, без преобразования.
    const res = await serverApi.get(`/operation/typeoperation/static/${type}`, {
      parsed: true
    });

    // Возвращаем статистику вызывающему store.
    return res;
  };

  /**
   * Возвращает тип операции по id
   * @param dto
   * @returns
   */
  const fetchGetTypeOperationById = async (
    dto: GetTypeOperationByIdDtoType
  ): Promise<ModelTypeOperation> => {
    const result = await serverApi.post(`/operation/typeoperation/get`, dto, {
      parsed: true
    });

    return result;
  };

  return {
    getAllTypeOperations,
    fetchCheckOperationNameExisting,
    fetchCreateTypeOperation,
    fetchUpdateTypeOperation,
    fetchDeleteTypeOperation,
    updateOperation,
    createOperation,
    fetchOneOperationById,
    fetchBanOperation,
    fetchGetAllTypeOperationsStatic,
    fetchGetTypeOperationById
  };
};

export default useOperation;
