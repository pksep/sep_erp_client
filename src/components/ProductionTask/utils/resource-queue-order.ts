import type {
  ResourceQueueDrag,
  ResourceQueueRef
} from '@/api/interface/resource-queue-snapshot';
import type { ModelMarks, ModelOperation } from '@pksep/zod-shared';
import type { IExecutiveTableItem } from '../interface';

/** Возвращает работу, которую сохранённая отметка может закрыть. */
export const getQueueCompletionRef = (
  item: Pick<
    IExecutiveTableItem,
    'operationPosId' | 'assignmentId' | 'remaining' | 'marks'
  > | null,
  mark: Pick<ModelMarks, 'id' | 'kol' | 'brak'> | null,
  marksBeforeSave?: Pick<ModelMarks, 'id' | 'kol' | 'brak' | 'ban'>[]
): ResourceQueueRef | null => {
  if (!item?.operationPosId || item.remaining <= 0 || !mark || mark.brak)
    return null;

  // Форма читает свежие отметки при открытии; строка могла остаться прежней
  // после частичной отметки или изменения в другом открытом окне.
  const completedBeforeSave = marksBeforeSave
    ?.filter(saved => !saved.brak && !saved.ban && saved.id !== mark.id)
    .reduce((sum, saved) => sum + saved.kol, 0);
  const displayedCompleted = item.marks.reduce(
    (sum, saved) => sum + saved.countComplited,
    0
  );
  const previous = item.marks.find(saved => saved.id === mark.id);
  const added =
    completedBeforeSave === undefined
      ? mark.kol - (previous?.countComplited ?? 0)
      : completedBeforeSave + mark.kol - displayedCompleted;
  if (added < item.remaining) return null;

  return {
    operationPositionId: item.operationPosId,
    assignmentId: item.assignmentId ?? null
  };
};

/** Проверяет закрытие строки после изменения отметок в окне её операций. */
export const getQueueCompletionRefFromOperations = (
  item: Pick<
    IExecutiveTableItem,
    | 'operationPosId'
    | 'assignmentId'
    | 'remaining'
    | 'marks'
    | 'currentOperation'
  >,
  operations: Pick<ModelOperation, 'id' | 'marks'>[]
): ResourceQueueRef | null => {
  const marks = operations.find(
    operation => operation.id === item.currentOperation?.id
  )?.marks;
  const mark = marks?.find(saved => !saved.brak && !saved.ban);

  // Переиспользуем проверку количества и идентичности доли из прямой формы.
  return mark ? getQueueCompletionRef(item, mark, marks) : null;
};

/** Возвращает самостоятельный ключ задачи или конкретной доли операции. */
export const getResourceQueueRefKey = (ref: ResourceQueueRef): string => {
  // Задача доски не совпадает с производственной операцией с таким же числом ID.
  return ref.taskId !== undefined
    ? `task:${ref.taskId}`
    : `operation:${ref.operationPositionId}:${ref.assignmentId ?? 'primary'}`;
};

/** Сравнивает работу с учётом отдельной идентичности задачи и доли операции. */
export const isSameResourceQueueRef = (
  first: ResourceQueueRef,
  second: ResourceQueueRef
): boolean => getResourceQueueRefKey(first) === getResourceQueueRefKey(second);

/** Находит точку вставки среди видимых соседей работы с собственной датой. */
export const getVisibleQueuePredecessor = (
  change: ResourceQueueDrag,
  available: readonly ResourceQueueRef[]
): ResourceQueueRef | null | undefined => {
  const visible = change.order ?? [];
  const sourceIndex = visible.findIndex(row =>
    isSameResourceQueueRef(row, change.source)
  );
  if (sourceIndex < 0) return undefined;

  const indices = new Map(
    available.map((row, index) => [getResourceQueueRefKey(row), index])
  );
  // Сначала ищем со стороны выбранной цели. Если там только закреплённые
  // строки, ближайшая доступная работа с другой стороны тоже задаёт место.
  const directions = change.placement === 'after' ? [-1, 1] : [1, -1];
  for (const step of directions) {
    for (let i = sourceIndex + step; i >= 0 && i < visible.length; i += step) {
      const index = indices.get(getResourceQueueRefKey(visible[i]));
      if (index === undefined) continue;

      // Для вставки перед соседом учитываем и скрытого фильтром предшественника.
      return step < 0 ? available[index] : available[index - 1] ?? null;
    }
  }

  return undefined;
};

/** Возвращает правую границу окна вокруг перемещённой работы в видимой таблице. */
export const getQueueWindowTarget = <T>(
  rows: T[],
  source: ResourceQueueRef,
  getRef: (row: T) => ResourceQueueRef,
  isExternal: (row: T) => boolean
): ResourceQueueRef | undefined => {
  const index = rows.findIndex(row =>
    isSameResourceQueueRef(getRef(row), source)
  );
  if (index < 0 || !rows.slice(0, index).some(isExternal)) return undefined;

  const next = rows.slice(index + 1).find(isExternal);

  return next ? getRef(next) : undefined;
};

/** Показывает выбранный порядок независимо от ещё не пересчитанных дат строк. */
export const applyResourceQueueOrder = <T>(
  rows: T[],
  order: readonly ResourceQueueRef[] | null | undefined,
  getRef: (row: T) => ResourceQueueRef
): T[] => {
  if (!order?.length) return rows;

  const indices = new Map(
    order.map((ref, index) => [getResourceQueueRefKey(ref), index])
  );
  const ordered = rows.filter(row =>
    indices.has(getResourceQueueRefKey(getRef(row)))
  );
  ordered.sort(
    (first, second): number =>
      indices.get(getResourceQueueRefKey(getRef(first)))! -
      indices.get(getResourceQueueRefKey(getRef(second)))!
  );
  let cursor = 0;

  // Новые страницы и строки вне текущего фильтра сохраняют свои места и значения.
  // Повторное обновление данных не применяет одни и те же переносы второй раз.
  return rows.map(row =>
    indices.has(getResourceQueueRefKey(getRef(row))) ? ordered[cursor++] : row
  );
};
