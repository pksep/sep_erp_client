interface IFilterByIds {
  id: number;
}

export class GetByTypeOperationDto {
  typeOperationId: number;
  filterByIds?: IFilterByIds[];
}
