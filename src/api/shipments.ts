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
  ): Promise<IPaginationReturnData<ModelShipments>> => {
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
  const fetchUpdateReadyToShipStatus = (id: number, isReadyToShip: boolean) => {
    const res = serverApi.put(`/shipments/status/ready-to-ship/${id}`, {
      readyToShip: isReadyToShip
    });

    return res;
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
    fetchUpdateReadyToShipStatus
  };
};

export default useShipments;
