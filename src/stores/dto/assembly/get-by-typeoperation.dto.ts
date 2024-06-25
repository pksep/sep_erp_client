interface IFilterByIds {
  id: number;
  typeIzd: string;
}

export class GetByTypeOperationDto {
  typeOperationId: number;
  filterByIds: IFilterByIds[];
}
