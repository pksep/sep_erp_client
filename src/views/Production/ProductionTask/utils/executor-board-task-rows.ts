import {
  calculateEndDate,
  calculateStartDate,
  DateMethods,
  tablesEnumConfig
} from '@pksep/zod-shared';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import {
  getOperationEndAlert,
  getOperationStartAlert
} from '@/utils/date/get-operation-date-alert';
import { removeTagOverContent } from '@/utils/strings/remove-tag-over-content';
import { getTimeFromMinute, getTimeHoursFromMinutes } from '@/utils/time';
import { addBoardTaskWorkloadDays } from '@/components/ProductionTask/Workload/extension/board-task-workload';
import { WORKLOAD_PAGE_DAYS } from '@/components/ProductionTask/Workload/constants';
import { getTaskFieldPermissions } from '@/views/TaskBoard/utils/task-field-permissions';
import type { IWorkloadExecuter } from '@/components/ProductionTask/Workload/interface';
import type { IRangeForDatePicker } from '@/utils/interface';
import type {
  IExecutorBoardTask,
  IExecutorBoardTaskRow
} from '../interface/executor-board-tasks';

/** Формирует ключ локального календарного дня без времени и сдвига в UTC. */
const getWorkDateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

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

/** Заполняет сроки задачи по её норме и общему рабочему календарю ERP. */
export const getExecutorBoardTaskRows = (
  tasks: IExecutorBoardTask[],
  search: string,
  startRange: IRangeForDatePicker | null,
  readyRange: IRangeForDatePicker | null,
  currentBoardUserId: string | null = null,
  dailyWorkMinutes?: Record<string, number>
): IExecutorBoardTaskRow[] => {
  const query = search.trim().toLocaleLowerCase();
  const dateMethods = new DateMethods();

  return tasks.flatMap(task => {
    // HTML описания преобразуем в текст; разметка задач не исполняется в таблице.
    const description = removeTagOverContent(task.description || '').trim();

    if (
      task.deletedAt ||
      (query &&
        !`${task.title} ${description} ${task.linkedEntity?.designation || ''}`
          .toLocaleLowerCase()
          .includes(query)) ||
      !matchesRange(task.startDate, startRange) ||
      !matchesRange(task.dueDate, readyRange)
    ) {
      return [];
    }

    // Норма задачи — полная длительность, она не умножается на число исполнителей.
    const norm = task.timeNormMinutes ?? 0;
    const hasValidNorm = Number.isFinite(norm) && norm >= 0;
    const start = task.startDate ? new Date(task.startDate) : null;
    const due = task.dueDate ? new Date(task.dueDate) : null;
    const validStart = start && Number.isFinite(start.getTime()) ? start : null;
    const validDue = due && Number.isFinite(due.getTime()) ? due : null;
    // У задачи с нулевой длительностью окончание совпадает с началом даже на границе смены.
    let finish = hasValidNorm ? validStart : null;
    if (finish && norm > 0)
      finish = calculateEndDate(finish, norm, { dailyWorkMinutes });
    const calculatedStart =
      hasValidNorm && norm > 0 && validDue
        ? calculateStartDate(validDue, norm, { dailyWorkMinutes })
        : null;

    return [
      {
        id: task.id,
        isAutomaticStartTime: task.isAutomaticStartTime,
        isManualStartTime: task.isManualStartTime,
        // Контекст нужен штатной карточке поверх текущей страницы.
        projectId: task.projectId,
        canReadTask: task.canReadTask,
        image: task.linkedEntityImage,
        timeNormMinutes: hasValidNorm ? norm : 0,
        startTimeValue: task.startDate,
        endTimeValue: finish,
        startTimeAlert: getOperationStartAlert(validStart),
        calculatedTimeAlert: getOperationEndAlert(
          finish,
          finish && validDue ? finish <= validDue : undefined
        ),
        // Используем правила той же роли, что в карточке задачи.
        canEditStartDate:
          task.canReadTask !== false &&
          getTaskFieldPermissions(
            {
              id: task.id,
              createdById: task.createdById,
              controllerIds: task.controllerIds?.map(String),
              responsibleIds: task.responsibleIds?.map(String),
              assigneeIds: task.assignees.map(assignment =>
                String(assignment.userId)
              )
            },
            currentBoardUserId,
            task.taskPermissions
          ).canEditStartDate,
        cells: {
          [tablesEnumConfig.name]: task.title,
          [tablesEnumConfig.description]: description,
          [tablesEnumConfig.entityType]: 'З',
          [tablesEnumConfig.designation]: task.linkedEntity?.designation || '',
          [tablesEnumConfig.timeToProduction]: hasValidNorm
            ? getTimeFromMinute(norm)
            : '-',
          [tablesEnumConfig.responsibleUserName]: task.assignees
            .map(
              assignment =>
                assignment.user?.login || assignment.user?.initial || '-'
            )
            .join(', '),
          // У самостоятельной задачи нет предыдущей технологической операции.
          [tablesEnumConfig.workStartReadinessDelay]: '-',
          [tablesEnumConfig.calculatedStartTimeDelay]:
            calculatedStart && validStart
              ? getTimeHoursFromMinutes(
                  dateMethods.calculateDeltaTime(validStart, calculatedStart)
                )
              : '-',
          [tablesEnumConfig.calculateNeedsTime]: getLocalDateAndTime(
            finish || undefined,
            true
          ),
          [tablesEnumConfig.productionDelay]:
            finish && validDue
              ? getTimeHoursFromMinutes(
                  dateMethods.calculateDeltaTime(finish, validDue)
                )
              : '-',
          [tablesEnumConfig.calculatedCreateTime]: getLocalDateAndTime(
            validDue || undefined,
            true
          ),
          [tablesEnumConfig.startTime]: task.startDate
            ? getLocalDateAndTime(task.startDate, true).replace(' ', '\n')
            : '-',
          [tablesEnumConfig.entityCalculatedCreateTimeColumn]:
            getLocalDateAndTime(task.dueDate, true)
        }
      }
    ];
  });
};

/** Добавляет норму к готовности и началу задачи, как в двух показателях загрузки ERP. */
export const addExecutorBoardTaskWorkload = (
  executers: IWorkloadExecuter[],
  tasks: IExecutorBoardTask[],
  executorId: number,
  executorName = '',
  executorTabel?: string
): IWorkloadExecuter[] => {
  const activeTasks = tasks.filter(
    task =>
      !task.deletedAt &&
      (task.isProductionInProgress ??
        (task.columnStatus === 'queued' ||
          task.columnStatus === 'in_progress')) &&
      Boolean(task.timeNormMinutes)
  );
  const rows = [...executers];

  // У сотрудника с одними задачами досок может ещё не быть производственной строки.
  if (
    activeTasks.length &&
    !rows.some(item => item.executer.id === executorId)
  ) {
    rows.push({
      executer: {
        id: executorId,
        label: executorName,
        // Табель нужен для создания следующей задачи из строки без ПЗ.
        ...(executorTabel ? { tabel: executorTabel } : {})
      },
      isDebt: false,
      // Повторяем двухнедельное окно штатного запроса, без чужих смен и дельт.
      days: Array.from({ length: WORKLOAD_PAGE_DAYS }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index);

        return {
          workDate: getWorkDateKey(date),
          normHours: 0,
          startWorkloadMinutes: 0,
          deltaTime: 0,
          datesToCheck: []
        };
      })
    });
  }

  // Копируем дни: повторный пересчёт не должен накапливать норму в исходных данных.
  return rows.map(executer => {
    if (executer.executer.id !== executorId) return executer;

    const days = addBoardTaskWorkloadDays(executer.days, activeTasks);

    return { ...executer, days };
  });
};
