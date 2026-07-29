import type {
  OrdersSummaryByEntityResponseZodType,
  OrdersSummaryByEntityRowZodType
} from '@pksep/zod-shared';

/** Строка сводной таблицы с балансом планового прихода из API. */
export type TOrdersSummaryByEntityRow = OrdersSummaryByEntityRowZodType & {
  plannedIncomingFinal: number;
};

/** Ответ API сводной таблицы с расширенными строками. */
export type TOrdersSummaryByEntityResponse = Omit<
  OrdersSummaryByEntityResponseZodType,
  'rows'
> & {
  rows: TOrdersSummaryByEntityRow[];
};
