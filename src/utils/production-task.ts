import type {
  ModelProductionTask,
  OrdersSummaryByEntityRowZodType
} from '@pksep/zod-shared';

/**
 * Возвращает постоянный номер декомпозированного ПЗ из обычного либо агрегированного ответа.
 * @param task - Производственное задание из shared-контракта.
 * @returns Постоянный номер или fallback по старому порядку API.
 */
export const getProductionTaskSubtaskNumber = (
  task:
    | ModelProductionTask
    | Partial<
        Pick<
          OrdersSummaryByEntityRowZodType,
          'parentProductionTaskId' | 'subtaskNumber' | 'subtaskOrder'
        >
      >
): number | null => {
  // Поддерживаем snake_case модели ПЗ и camelCase агрегированной сводки.
  const subtaskNumber =
    Reflect.get(task, 'subtask_number') ?? Reflect.get(task, 'subtaskNumber');

  if (Number.isInteger(Number(subtaskNumber)) && Number(subtaskNumber) >= 1) {
    return Number(subtaskNumber);
  }

  const parentProductionTaskId =
    Reflect.get(task, 'parent_production_task_id') ??
    Reflect.get(task, 'parentProductionTaskId');

  // У корневого ПЗ нет внутреннего номера семьи.
  if (parentProductionTaskId == null) return null;

  const subtaskOrder =
    Reflect.get(task, 'subtask_order') ?? Reflect.get(task, 'subtaskOrder');

  // Fallback сохраняет совместимость до применения новой миграции на backend.
  return Number(subtaskOrder ?? 0) + 1;
};
