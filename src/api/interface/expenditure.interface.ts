import type {
  GetExpenditureRequestDto,
  IResponseRowsPagination,
  ModelExpenditureConsumption
} from '@pksep/zod-shared';

/** Контракт существующего маршрута чтения расходов склада. */
export interface IExpenditureApi {
  fetchGetExpenditures(
    data: GetExpenditureRequestDto
  ): Promise<IResponseRowsPagination<ModelExpenditureConsumption>>;
}
