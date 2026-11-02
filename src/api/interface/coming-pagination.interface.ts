import type {
  IPaginationReturnData,
  ProductionPlanSortField,
  ProductionPlanSortRule
} from '@pksep/zod-shared';

/** Единственное поддерживаемое поле сортировки основной таблицы прихода. */
export interface IComingSortRule extends ProductionPlanSortRule {
  sortField: ProductionPlanSortField.calculatedCreateTime;
}

/** Параметры сортировки прихода до публикации обновлённого общего DTO. */
export type TComingPaginationRequest<T> = T & {
  sort?: IComingSortRule[];
};

/** Ответ прихода; локальное расширение до публикации обновлённого общего DTO. */
export interface IComingPaginationResponse<T> extends IPaginationReturnData<T> {
  hasAvailableComing: boolean;
}
