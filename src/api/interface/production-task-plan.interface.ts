import type {
  IPaginationReturnData,
  IzdType,
  ModelAssemble,
  ModelMetaloworking
} from '@pksep/zod-shared';

/** Сервер обогащает плоский список плана рекомендуемым количеством. */
export type TProductionTaskPlanRow = (ModelAssemble | ModelMetaloworking) & {
  myQuantity: number;
  type_izd?: IzdType;
};

export interface IProductionTaskPlanResponse
  extends IPaginationReturnData<TProductionTaskPlanRow> {
  complect: number[];
}
