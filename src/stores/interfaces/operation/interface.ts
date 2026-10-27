import type {
  ProductionOperationType,
  StockOrderType
} from '@pksep/zod-shared';

/** Параметры статистики с обоими видами значений действующих потребителей. */
export interface IOperationTypeStaticParams {
  forWorking?: StockOrderType | ProductionOperationType;
}
