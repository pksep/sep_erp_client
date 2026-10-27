import type { Ref } from 'vue';
import type { IRangeForDatePicker } from '@pksep/yui';
import type {
  ExpenditureTypeEnum,
  ModelCompany,
  ModelExpenditureConsumption
} from '@pksep/zod-shared';
import type { IExtenstionOptions } from '@/utils/extensions/interface';
import type { IFilterTypeOption } from '@/UI/Filters/interface';
import type {
  IConsumptionOrder,
  IUnmountSaveExpenditureWaybill
} from '@/views/Sclad/ConsumptionSclad/interfaces/interface';

/** Восстанавливаемые фильтры и декораторы таблицы расхода. */
export type TConsumptionTableOptions = IExtenstionOptions & {
  filters?: {
    q?: string;
    range?: IRangeForDatePicker;
    type?: ExpenditureTypeEnum[] | null;
  };
};

/** Состояния загрузки и отображаемые строки таблицы расхода. */
export interface IConsumptionTableState {
  isScrolling: boolean;
  page: number;
  searchString: string;
  consumer: ModelCompany | null;
  items: IConsumptionOrder[];
  type: ExpenditureTypeEnum[] | null;
  optionsType: IFilterTypeOption<ExpenditureTypeEnum>[];
  loader: boolean;
  isPaginating: boolean;
  isErrorFetch: boolean;
}

/** Публичный контракт локальной таблицы расхода. */
export interface IConsumptionTable {
  state: IConsumptionTableState;
  range: Ref<IRangeForDatePicker>;
  handleRange(range: IRangeForDatePicker | Date | null): void;
  fetchConsumptions(): Promise<ModelExpenditureConsumption[] | null>;
  callPagination(event: Event): void;
  resetFilters(): void;
  clearPagination(): void;
  getOneConsumptionOrder(order: ModelExpenditureConsumption): IConsumptionOrder;
  unmountChangeWaybill(data: IUnmountSaveExpenditureWaybill): void;
  unmountSearch(value: string): void;
}
