interface IFilterByIds {
  id: number;
  typeIzd: string;
}

export class GetByTypeOperationDto {
  typeOperationId: number;
  filterByIds: IFilterByIds[];
}

export class GetAllAssembleKitDto {
  offset: number;
  currentPage: number;
  shipmentId?: number;
  status: string;
  search_str: string;
  sort_kit_count: string;
  responsible_id: number;
  assembly_id?: number;
  cbeds_ids?: number[] = [];
  product_ids?: number[] = [];
  isShowDeactivate: boolean;
}
