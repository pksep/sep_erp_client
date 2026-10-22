import { tablesEnumConfig } from '@pksep/zod-shared';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { removeTagOverContent } from '@/utils/strings/remove-tag-over-content';
import type { IRangeForDatePicker } from '@/utils/interface';
import type {
  IExecutorBoardTask,
  IExecutorBoardTaskRow
} from '../interface/executor-board-tasks';

/** Проверяет дату задачи по включительным границам календаря общей таблицы. */
const matchesRange = (
  value: string | null | undefined,
  range: IRangeForDatePicker | null
): boolean => {
  // Без фильтра в списке остаются и задачи без срока.
  if (!range?.start && !range?.end) return true;
  if (!value) return false;

  const date = new Date(value).getTime();
  const end = range.end ? new Date(range.end) : null;

  // Календарь выбирает дни: конечный день включаем целиком.
  end?.setHours(23, 59, 59, 999);

  return (
    Number.isFinite(date) &&
    (!range.start || date >= new Date(range.start).getTime()) &&
    (!end || date <= end.getTime())
  );
};

/** Заполняет только доступные из задачи ячейки, не создавая фиктивных производственных данных. */
export const getExecutorBoardTaskRows = (
  tasks: IExecutorBoardTask[],
  search: string,
  startRange: IRangeForDatePicker | null,
  readyRange: IRangeForDatePicker | null
): IExecutorBoardTaskRow[] => {
  const query = search.trim().toLocaleLowerCase();

  return tasks.flatMap(task => {
    // HTML описания преобразуем в текст; разметка задач не исполняется в таблице.
    const description = removeTagOverContent(task.description || '').trim();

    if (
      (query &&
        !`${task.title} ${description}`.toLocaleLowerCase().includes(query)) ||
      !matchesRange(task.startDate, startRange) ||
      !matchesRange(task.dueDate, readyRange)
    ) {
      return [];
    }

    return [
      {
        id: task.id,
        // Открываем существующий экран задачи, который сам проверяет доступ к проекту.
        taskLocation: task.projectId
          ? `/projects?view=main&taskProject=${task.projectId}&task=${task.id}`
          : undefined,
        cells: {
          [tablesEnumConfig.name]: task.title,
          [tablesEnumConfig.description]: description,
          [tablesEnumConfig.entityType]: 'ДЗ',
          [tablesEnumConfig.responsibleUserName]: task.assignees
            .map(
              assignment =>
                assignment.user?.login || assignment.user?.initial || '-'
            )
            .join(', '),
          // Макет не приравнивает срок задачи к производственным датам операции.
          [tablesEnumConfig.startTime]: getLocalDate(task.startDate, '-'),
          [tablesEnumConfig.entityCalculatedCreateTimeColumn]:
            getLocalDateAndTime(task.dueDate, true)
        }
      }
    ];
  });
};
