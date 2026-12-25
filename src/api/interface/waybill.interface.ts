import type {
  CreateWaybillDtoZodType,
  DateRangeType,
  IPaginationReturnData,
  ModelWaybill,
  ProductionOperationType,
  UpdateWaybillDto,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';

/** Фильтры страницы накладных, используемые существующим API. */
export interface IWaybillPaginationRequest {
  page: number;
  dateRange?: DateRangeType;
  typeComing?: WaybilTypeComingEnums | null;
  searchString?: string;
}

export interface IWaybillByStockOrderProduct {
  kol?: number;
  worker_id?: number;
}

export interface IWaybillByStockOrder extends ModelWaybill {
  count?: number;
  product?: IWaybillByStockOrderProduct[];
}

export interface ISupplierInvoicePosition {
  name: string;
  quantity: number;
  unit: string | null;
  amountWithoutVat: number;
}

export interface ISupplierInvoiceRecognition {
  positions: ISupplierInvoicePosition[];
  skippedRows: number;
}

/** Контракт существующих серверных маршрутов накладных. */
export interface IWaybillApi {
  fetchWaybills(
    data: IWaybillPaginationRequest
  ): Promise<IPaginationReturnData<ModelWaybill>>;
  fetchWaybillsByStockOrder(
    stockOrderId: number,
    stockType?: ProductionOperationType
  ): Promise<IWaybillByStockOrder[] | null>;
  fetchWaybillById(id: number): Promise<ModelWaybill | null>;
  createWaybill(dto: CreateWaybillDtoZodType): Promise<ModelWaybill | null>;
  updateWaybill(dto: UpdateWaybillDto): Promise<ModelWaybill>;
  fetchLastWaybill(): Promise<ModelWaybill | null>;
  recognizeSupplierInvoice(
    document: File
  ): Promise<ISupplierInvoiceRecognition>;
}
