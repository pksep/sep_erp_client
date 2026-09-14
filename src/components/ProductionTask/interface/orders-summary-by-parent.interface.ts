/** Готовые значения сводной таблицы, сгруппированные для отображения по ПЗ. */
export interface IOrdersSummaryByParent {
  needByProductionTask: Map<number, number>;
  deficitByProductionTask: Map<number, number>;
}
