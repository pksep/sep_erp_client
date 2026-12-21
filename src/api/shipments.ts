import serverApi from '@/utils/api/server-api';
import {
  ChangeDateUrgencyDto,
  ShipmentItemByEntityResponse,
  GetAttributesDto,
  IPaginationReturnData,
  ModelShComplit,
  ModelShipments,
  ShCheckDto,
  ShipmentCheckPaginationDto,
  ShipmentsListPaginationDto,
  ShipmentsListPaginationResponseDto,
  ShipmentsPaginateDto,
  UpCreateShipmentsDto,
  GetShipmentItemsByEntityDto
} from '@pksep/zod-shared';
import type { TWithWarehouseReadinessDateFilter } from '@/utils/interface/warehouse-readiness-date-filter';
import type { IShipmentPagination } from './interface/shipment-pagination';
import type {
  IReadyToShipQuantityResponse,
  IReadyToShipQuantityAvailability,
  IReadyToShipStatusResponse
} from './interface/ready-to-ship-quantity';

const useShipments = () => {
  const fetchCreateShipments = async (
    data: UpCreateShipmentsDto
  ): Promise<ModelShipments> => {
    const res = await serverApi.post(`/shipments`, data, {
      parsed: true
    });
    return res?.data;
  };

  const createShComplit = async (data: ShCheckDto): Promise<boolean> => {
    const res = await serverApi.post(`/shipments/shcheck`, data, {
      parsed: true
    });
    return Boolean(res);
  };

  const fetchShComplitPagination = async (
    data: ShipmentCheckPaginationDto
  ): Promise<IPaginationReturnData<ModelShComplit>> => {
    const res = await serverApi.post(`/shipments/shcheck/pagination`, data, {
      parsed: true
    });
    return res;
  };

  const createShUpdate = async (data: FormData): Promise<ModelShComplit> => {
    // serverApi handles FormData automatically if passed as body
    const res = await serverApi.post(`/shipments/shcheckupdate`, data, {
      parsed: true
    });
    return res;
  };

  const fetchShComplitById = async (id: number): Promise<ModelShComplit> => {
    const res = await serverApi.get(`/shipments/shcomplite/${id}`, {
      parsed: true
    });
    return res;
  };

  const fetchShComplitByIdHead = async (id: number): Promise<boolean> => {
    const res = await serverApi.head(`/shipments/shcomplite/${id}`);
    return res.status === 200;
  };

  const fetchShComplitAll = async (): Promise<ModelShComplit[]> => {
    const res = await serverApi.get(`/shipments/shcheck`, {
      parsed: true
    });
    return res;
  };

  const combackComplit = async (id: number): Promise<boolean> => {
    const res = await serverApi.delete(`/shipments/combackcomplit/${id}`, {
      parsed: true
    });
    return Boolean(res);
  };

  const updateShipments = async (
    data: UpCreateShipmentsDto
  ): Promise<boolean> => {
    const res = await serverApi.put(`/shipments`, data, {
      parsed: true
    });
    return Boolean(res);
  };

  const fetchOneShipment = async (id: number): Promise<ModelShipments> => {
    const res = await serverApi.get(`/shipments/oneships/${id}`, {
      parsed: true
    });
    return res;
  };

  const fetchShipmentsPagination = async (
    data: TWithWarehouseReadinessDateFilter<ShipmentsPaginateDto>,
    signal?: AbortSignal
  ): Promise<IShipmentPagination> => {
    const res = await serverApi.post(`/shipments/pagination`, data, {
      parsed: true,
      requset: {
        signal
      }
    });
    return res;
  };

  const deleteShipments = async (id: number): Promise<boolean> => {
    const res = await serverApi.delete(`/shipments/${id}`, {
      parsed: true
    });
    return Boolean(res);
  };

  const fetchIncludesFolderSh = async (data: {
    id: number;
    includes: string[];
  }): Promise<ModelShipments> => {
    const res = await serverApi.post(
      `/shipments/getinclude/${data.id}/`,
      data,
      {
        parsed: true
      }
    );
    return res;
  };

  /**
   * Возвращает заказ по ID
   * @param id
   * @returns
   */
  const fetchAllShipmentsById = async (id: number): Promise<ModelShipments> => {
    const res = await serverApi.get(`/shipments/light/${id}`, {
      parsed: true
    });

    return res;
  };

  const fetchIzdToShipments = async (id: number): Promise<ModelShipments> => {
    const res = await serverApi.get(`/shipments/one/izd/${id}/`, {
      parsed: true
    });
    return res;
  };

  /** Загружает спецификацию заказа по правам отгрузки, без доступа к базе изделий. */
  const fetchShipmentComplectation = async (
    id: number
  ): Promise<ModelShipments> => {
    return serverApi.get(`/shipments/complectation/${id}`, { parsed: true });
  };

  const fetchAttributes = async (
    dto: GetAttributesDto
  ): Promise<ModelShipments[]> => {
    const res = await serverApi.post(`/shipments/attributes/`, dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает все заказы в сборке c пагинацией
   * @param data
   * @param isLight Получить полные модели заказа или не полные
   * @returns
   */
  const fetchAllShipmentsListPagination = async (
    data: ShipmentsListPaginationDto,
    isLight: boolean
  ): Promise<ShipmentsListPaginationResponseDto> => {
    const res = await serverApi.post(
      `/shipments/shipments-list/pagination/${isLight}`,
      data,
      {
        parsed: true
      }
    );

    return res;
  };

  const updateDateUrgency = async (
    data: ChangeDateUrgencyDto
  ): Promise<boolean> => {
    const res = await serverApi.put(`/shipments/urgency`, data, {
      parsed: true
    });
    return res;
  };

  const fetchDocumentsShipments = async (id: number) => {
    const res = await serverApi.get(`/shipments/documents/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Устанавливае дату плановой готовности склада
   * @param stockOrderItemId
   * @param date
   * @returns
   */
  const fetchSetWarehouseReadinessDate = async (
    shipmentId: number,
    date: Date
  ): Promise<void> => {
    const response = await serverApi.put(
      '/shipments/set/warehouse/date',
      {
        shipmentId,
        date
      },
      {
        parsed: true
      }
    );

    return response;
  };

  const fetchGetShipmentItemsByEntity = async (
    dto: GetShipmentItemsByEntityDto
  ): Promise<ShipmentItemByEntityResponse[]> => {
    const res = await serverApi.post(`/shipments/items/by-entity`, dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Меняем состояние готовности
   * @param id
   * @param isReadyToShip
   * @returns
   */
  const fetchUpdateReadyToShipStatus = async (
    id: number,
    isReadyToShip: boolean
  ): Promise<IReadyToShipStatusResponse> => {
    const response: unknown = await serverApi.put<IReadyToShipStatusResponse>(
      `/shipments/status/ready-to-ship/${id}`,
      { readyToShip: isReadyToShip },
      { parsed: true }
    );

    // Сервер может вернуть обычный статус, если остаток уже заняли другие ЗО.
    if (
      typeof response !== 'object' ||
      response === null ||
      !('id' in response) ||
      response.id !== id ||
      !('status' in response) ||
      typeof response.status !== 'string' ||
      !('ready_to_ship_quantity' in response) ||
      (response.ready_to_ship_quantity !== null &&
        (typeof response.ready_to_ship_quantity !== 'number' ||
          !Number.isInteger(response.ready_to_ship_quantity) ||
          response.ready_to_ship_quantity < 0)) ||
      !('available_ready_to_ship_quantity' in response) ||
      typeof response.available_ready_to_ship_quantity !== 'number' ||
      !Number.isInteger(response.available_ready_to_ship_quantity) ||
      response.available_ready_to_ship_quantity < 0
    ) {
      throw new Error('Некорректный ответ смены статуса готовности');
    }

    return {
      id: response.id,
      status: response.status,
      ready_to_ship_quantity: response.ready_to_ship_quantity,
      available_ready_to_ship_quantity:
        response.available_ready_to_ship_quantity
    };
  };

  /** Загружает доступный остаток, не занятый назначениями других ЗО. */
  const fetchReadyToShipQuantityAvailability = async (
    id: number
  ): Promise<IReadyToShipQuantityAvailability> => {
    const response: unknown =
      await serverApi.get<IReadyToShipQuantityAvailability>(
        `/shipments/ready-to-ship-quantity/${id}`,
        { parsed: true }
      );

    // Не разрешаем ввод по устаревшему локальному остатку при ошибке контракта.
    if (
      typeof response !== 'object' ||
      response === null ||
      !('id' in response) ||
      response.id !== id ||
      !('kol' in response) ||
      typeof response.kol !== 'number' ||
      !Number.isInteger(response.kol) ||
      response.kol < 0 ||
      !('status' in response) ||
      typeof response.status !== 'string' ||
      !('ready_to_ship_quantity' in response) ||
      (response.ready_to_ship_quantity !== null &&
        (typeof response.ready_to_ship_quantity !== 'number' ||
          !Number.isInteger(response.ready_to_ship_quantity) ||
          response.ready_to_ship_quantity < 0)) ||
      !('availableQuantity' in response) ||
      typeof response.availableQuantity !== 'number' ||
      !Number.isInteger(response.availableQuantity) ||
      response.availableQuantity < 0 ||
      response.availableQuantity > response.kol ||
      !('freeQuantity' in response) ||
      typeof response.freeQuantity !== 'number' ||
      !Number.isInteger(response.freeQuantity) ||
      response.freeQuantity < 0 ||
      response.availableQuantity !==
        Math.min(response.freeQuantity, response.kol)
    ) {
      throw new Error('Некорректный ответ доступного количества');
    }

    return {
      id: response.id,
      kol: response.kol,
      status: response.status,
      ready_to_ship_quantity: response.ready_to_ship_quantity,
      freeQuantity: response.freeQuantity,
      availableQuantity: response.availableQuantity
    };
  };

  /** Сохраняет готовое количество отдельным запросом и возвращает значение сервера. */
  const fetchSetReadyToShipQuantity = async (
    id: number,
    quantity: number
  ): Promise<IReadyToShipQuantityResponse> => {
    // Получаем разобранный JSON только после успешного HTTP-ответа.
    const response: unknown = await serverApi.put<IReadyToShipQuantityResponse>(
      `/shipments/ready-to-ship-quantity/${id}`,
      { readyToShipQuantity: quantity },
      { parsed: true }
    );

    // Не закрываем форму и не меняем строку при неполном или неожиданном ответе.
    if (
      typeof response !== 'object' ||
      response === null ||
      !('id' in response) ||
      response.id !== id ||
      !('ready_to_ship_quantity' in response) ||
      typeof response.ready_to_ship_quantity !== 'number' ||
      !Number.isInteger(response.ready_to_ship_quantity) ||
      response.ready_to_ship_quantity < 0
    ) {
      throw new Error('Некорректный ответ сохранения готового количества');
    }

    return {
      id: response.id,
      ready_to_ship_quantity: response.ready_to_ship_quantity
    };
  };

  return {
    fetchCreateShipments,
    createShComplit,
    fetchShComplitPagination,
    createShUpdate,
    fetchShComplitById,
    fetchShComplitByIdHead,
    fetchShComplitAll,
    combackComplit,
    updateShipments,
    fetchOneShipment,
    fetchShipmentsPagination,
    deleteShipments,
    fetchIncludesFolderSh,
    fetchAllShipmentsById,
    fetchIzdToShipments,
    fetchShipmentComplectation,
    fetchAttributes,
    fetchAllShipmentsListPagination,
    updateDateUrgency,
    fetchDocumentsShipments,
    fetchSetWarehouseReadinessDate,
    fetchGetShipmentItemsByEntity,
    fetchUpdateReadyToShipStatus,
    fetchReadyToShipQuantityAvailability,
    fetchSetReadyToShipQuantity
  };
};

export default useShipments;
