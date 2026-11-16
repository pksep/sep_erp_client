import type { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';

export type TQueryValue = string | string[] | undefined;

/** Значения URL остаются строками до разбора фильтров. */
export interface IOnlineBoardQueryProps {
  q?: string;
  assemblyType?: string;
  rangeStart?: string;
  rangeEnd?: string;
  typeOperationIds?: string | string[];
  employeIds?: string | string[];
  parentIds?: string;
  ordersIds?: string | string[];
  orderFilterType?: string;
  childrenByProductionTaskIds?: string | string[];
  userIdByProductionTask?: string;
  isReadnessToComplectation?: string;
}

export interface IOnlineBoardQueryOptions {
  searchString: string;
  filters: IFilterObject | null;
  orderType?: string;
}
