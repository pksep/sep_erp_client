import type { OrdersSummaryByEntityRowZodType } from '@pksep/zod-shared';
import type { IOrdersSummaryByParent } from '../interface/orders-summary-by-parent.interface';

/** Группирует готовые числа из API сводной таблицы без перерасчёта дефицита. */
export const groupOrdersSummaryByParent = (
  rows: OrdersSummaryByEntityRowZodType[]
): IOrdersSummaryByParent => {
  const needByProductionTask = new Map<number, number>();
  const deficitByProductionTask = new Map<number, number>();

  for (const row of rows) {
    const productionTaskId = Number(row.parentPTNumber || 0);
    // Самостоятельные ЗС не приписываем какому-либо родительскому ПЗ.
    if (!productionTaskId) continue;

    needByProductionTask.set(
      productionTaskId,
      (needByProductionTask.get(productionTaskId) ?? 0) +
        Number(row.parentPTNeed || 0)
    );
    deficitByProductionTask.set(
      productionTaskId,
      (deficitByProductionTask.get(productionTaskId) ?? 0) +
        Number(row.deficit || 0)
    );
  }

  return { needByProductionTask, deficitByProductionTask };
};
