import useProductionTask from '@/api/production-task';
import useBoardApi from '@/api/board';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import { usePermissionsStore } from '@/stores/permissions';
import { EXECUTOR_PLANNING_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import { addBoardTaskWorkload } from './board-task-workload';
import type { IExecutorWorkloadTask } from '../interface/board-task-workload';
import { mergeWorkloadWorkdays } from './merge-workload-workdays';
import { WORKLOAD_PAGE_DAYS } from '@/components/ProductionTask/Workload/constants';
import { normalizeWorkloadRange } from '@/components/ProductionTask/Workload/extension/workload-range';
import {
  IUseWorkloadTableReturn,
  IWorkloadDay,
  IWorkloadFilters,
  IWorkloadItem,
  IWorkloadOperation,
  IWorkloadPage,
  IWorkloadTableState
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import type { IUseWorkloadTableOptions } from '@/components/ProductionTask/Workload/interface/workload-table-options';
import type { IRangeForDatePicker } from '@pksep/yui';
import {
  EnumSubdivision,
  IWorkloadByOperationData,
  StockOrderType
} from '@pksep/zod-shared';
import { onScopeDispose, reactive } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';
import type { IWorkloadCalendarResponse } from '@/api/interface/workload-calendar-response.interface';

/** Загружает и подготавливает таблицу через существующий API загрузки ресурсов. */
const useWorkloadTable = (
  options?: IUseWorkloadTableOptions
): IUseWorkloadTableReturn => {
  // Используем общую точку входа без изменения серверных расчётов.
  const { fetchWorkloadByEntity } = useProductionTask();
  const { fetchExecutorWorkload } = useBoardApi();
  const permissions = usePermissionsStore();

  const state = reactive<IWorkloadTableState>({
    entityType: null,
    items: [],
    dates: [],
    pendingDates: [],
    isFetchError: false,
    isBoardUnavailable: false,
    isPaginating: false,
    isPaginationError: false,
    hasMoreDates: true
  });

  let filters: IWorkloadFilters | null = null;
  let requestRevision = 0;
  let isFetching = false;
  let lastAllowedDate: string | null = null;

  /** Сохраняет места знакомых ресурсов и добавляет новые в алфавитном порядке. */
  const orderResources = (
    items: IWorkloadItem[],
    previous: IWorkloadItem[]
  ): IWorkloadItem[] => {
    const positions = new Map(
      previous.map((item, index) => [item.executer.id, index])
    );
    const end = previous.length;

    return [...items].sort(
      (left, right) =>
        (positions.get(left.executer.id) ?? end) -
          (positions.get(right.executer.id) ?? end) ||
        left.executer.label.localeCompare(right.executer.label, 'ru')
    );
  };

  /** Формирует до двух недель, не выходя за выбранный последний день. */
  const getPageDates = (
    start: Date,
    end: string | null,
    count = WORKLOAD_PAGE_DAYS
  ): string[] => {
    // Календарный шаг сохраняет границы дней при смене месяца и часового пояса.
    return Array.from({ length: count }, (_, offset): string => {
      const date = new Date(start);
      date.setDate(date.getDate() + offset);

      return getFormatedDate(date).slice(0, 10);
    }).filter(date => !end || date <= end);
  };

  /** Запрашивает только новую партию через прежний контракт диапазона дат. */
  const fetchPage = async (
    dates: string[],
    pageFilters: IWorkloadFilters,
    debtStart: string
  ): Promise<IWorkloadPage | null> => {
    // Сохраняем прежнее преобразование календарных границ для API.
    const range = getTimeForRequest({
      start: new Date(`${dates[0]}T00:00:00`),
      end: new Date(`${dates[dates.length - 1]}T00:00:00`)
    });
    const tasks: IExecutorWorkloadTask[] = [];
    let isBoardUnavailable = false;

    // Список назначений читается до ERP: иначе сотрудники без ПЗ теряются навсегда.
    if (
      pageFilters.entityType === StockOrderType.ass &&
      IS_BOARD_SERVICE_ENABLED &&
      permissions.canRequirement(EXECUTOR_PLANNING_VIEW_POLICY)
    ) {
      const start = new Date(`${dates[0]}T00:00:00`);
      const end = new Date(`${dates[dates.length - 1]}T00:00:00`);
      end.setDate(end.getDate() + 1);
      try {
        const result = await fetchExecutorWorkload(
          undefined,
          start.toISOString(),
          end.toISOString(),
          new Date(`${debtStart}T00:00:00`).toISOString(),
          options?.onlyProductionProjects
        );

        if (result.ok) tasks.push(...result.data);
        else isBoardUnavailable = true;
      } catch (error) {
        // Отмена сохраняет прежнее поведение; отказ доски не скрывает ПЗ.
        if (isAbortError(error)) throw error;
        isBoardUnavailable = true;
      }
    }

    const response = await fetchWorkloadByEntity({
      ...pageFilters,
      ...(tasks.length
        ? {
            additionalExecutorIds: [
              ...new Set(tasks.map(task => task.executorId))
            ]
          }
        : {}),
      range: {
        start: getFormatedDate(range.start),
        end: getFormatedDate(range.end)
      }
    });

    if (!response) return null;

    const items = response.map(getTableItem);

    // ERP сохраняет фильтры ресурсов, календари и все показатели операций ПЗ.
    return {
      items: addBoardTaskWorkload(items, tasks, dates),
      isBoardUnavailable
    };
  };

  /** Запрашивает загрузку с совместимыми фильтрами подразделения и операции. */
  const fetchWorkload = async (
    type: StockOrderType,
    subdivision?: EnumSubdivision | null,
    typeOperationId?: number | null,
    range?: IRangeForDatePicker,
    visibleDays = WORKLOAD_PAGE_DAYS,
    preservePosition = false
  ): Promise<void> => {
    // Новый набор фильтров отменяет применение незавершённой старой страницы.
    const revision = ++requestRevision;
    const pageFilters: IWorkloadFilters = {
      entityType: type,
      subdivision,
      typeOperationId
    };
    const selectedRange = normalizeWorkloadRange(
      range ?? { start: null, end: null }
    );
    const start = new Date(selectedRange.start ?? new Date());
    start.setHours(0, 0, 0, 0);

    const end = selectedRange.end
      ? getFormatedDate(selectedRange.end).slice(0, 10)
      : null;
    const dates = getPageDates(
      start,
      end,
      Math.max(
        WORKLOAD_PAGE_DAYS,
        visibleDays,
        preservePosition ? state.dates.length : 0
      )
    );

    filters = null;
    isFetching = true;
    state.isFetchError = false;
    state.isPaginating = false;

    // Предыдущая шапка остаётся видимой вместе со строками до применения ответа.
    if (state.entityType === null) state.pendingDates = dates;

    const func = async (): Promise<void> => {
      // Некорректные границы не превращаются в запрос с неопределёнными датами.
      const res = dates.length
        ? await fetchPage(dates, pageFilters, dates[0])
        : { items: [], isBoardUnavailable: false };

      // Устаревший ответ не меняет строки, даты или ошибки нового запроса.
      if (revision !== requestRevision) return;

      if (!res) {
        // Показываем штатное уведомление при пустом ответе API.
        showMessage('', 'Не удалось загрузить данные оборудования', 'e');
        state.isFetchError = true;
        return;
      }

      state.items = orderResources(
        res.items,
        state.entityType === type ? state.items : []
      );
      state.entityType = type;
      state.isBoardUnavailable = res.isBoardUnavailable;
      state.isPaginationError = false;
      state.dates = dates;
      filters = pageFilters;
      lastAllowedDate = end;
      state.hasMoreDates = !end || (dates.at(-1) ?? end) < end;
    };

    try {
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      return await func();
    } catch (error) {
      // Отмененный запрос не должен отображаться как ошибка таблицы.
      if (revision !== requestRevision || isAbortError(error)) return;

      // Сохраняем текущие строки и включаем возможность повторного запроса.
      state.isFetchError = true;
    } finally {
      if (revision === requestRevision) {
        isFetching = false;
        state.pendingDates = [];
      }
    }
  };

  /** Добавляет следующие две недели, сохраняя видимые строки и их задолженность. */
  const fetchNextDays = async (): Promise<void> => {
    // Повторные срабатывания observer не создают параллельные запросы страницы.
    const lastDate = state.dates.at(-1);

    if (
      isFetching ||
      state.isPaginating ||
      state.isFetchError ||
      !state.hasMoreDates ||
      !filters ||
      !lastDate ||
      state.items.length === 0
    )
      return;

    const revision = requestRevision;
    const start = new Date(`${lastDate}T00:00:00`);
    start.setDate(start.getDate() + 1);

    const dates = getPageDates(start, lastAllowedDate);
    state.pendingDates = dates;
    state.isPaginating = true;
    state.isPaginationError = false;

    try {
      // Долг относится к началу выбранного периода, а не к очередной странице.
      const page = await fetchPage(dates, filters, state.dates[0]);

      if (revision !== requestRevision) return;

      if (!page) {
        state.isPaginationError = true;

        return;
      }

      // Успешная следующая страница не восполняет задачи, пропущенные раньше.
      state.isBoardUnavailable ||= page.isBoardUnavailable;
      const pageItems = page.items;
      const itemsById = new Map(
        pageItems.map(item => [item.executer.id, item])
      );

      // Сохраняем прежние строки и добавляем сотрудников с задачами на новой странице.
      const previousIds = new Set(state.items.map(item => item.executer.id));
      const combinedItems = orderResources(
        [
          ...state.items,
          ...pageItems.filter(item => !previousIds.has(item.executer.id))
        ],
        state.items
      );
      state.items = combinedItems.map(item => {
        const nextItem = itemsById.get(item.executer.id);
        const days = new Map(item.days.map(day => [day.workDate, day]));

        for (const day of nextItem?.days || []) {
          // Дата служит ключом: повторный ответ не удваивает часы.
          days.set(day.workDate, day);
        }

        const projects = new Map(
          (item.projects ?? []).map(project => [project.projectId, project])
        );

        for (const project of nextItem?.projects ?? []) {
          projects.set(project.projectId, {
            ...project,
            isDebt: Boolean(
              projects.get(project.projectId)?.isDebt || project.isDebt
            )
          });
        }

        return {
          ...item,
          projects: [...projects.values()],
          days: [...days.values()]
        };
      });
      state.dates.push(...dates);
      state.hasMoreDates =
        !lastAllowedDate || dates[dates.length - 1] < lastAllowedDate;
    } catch (error) {
      if (revision !== requestRevision || isAbortError(error)) return;

      // Ошибка следующей партии не скрывает уже загруженные значения.
      state.isPaginationError = true;
    } finally {
      if (revision === requestRevision) {
        state.isPaginating = false;
        state.pendingDates = [];
      }
    }
  };

  /** Сохраняет метаданные операции из исходной выборки ресурсов. */
  const getOperation = (item: IWorkloadByOperationData): IWorkloadOperation => {
    // Тип операции остаётся числом для существующих переходов по таблице.
    return {
      typeOperationId: +item.typeOperationId,
      operationName: item.operationName,
      isDebt: item.debt
    };
  };

  /** Суммирует серверные показатели операций по календарным дням ресурса. */
  const getTableItem = (item: IWorkloadCalendarResponse): IWorkloadItem => {
    // Новые страницы используют тот же расчёт, что и начальная загрузка.
    const aggregateDays: Record<string, IWorkloadDay> = {};

    for (const day of item.operationWorkload.flatMap(
      op => op.positionsByDate
    )) {
      const currentDay = aggregateDays[day.workDate];

      if (currentDay) {
        // Суммируем операции ресурса, сохраняя отдельные показатели сроков.
        currentDay.startWorkloadMinutes =
          (currentDay.startWorkloadMinutes || 0) +
          (day.positions.startWorkloadMinutes || 0);
        currentDay.deltaTime += day.positions.deltaTime;
        currentDay.normHours += day.positions.normHours;
        currentDay.datesToCheck.push(
          ...day.positions.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        );
      } else {
        aggregateDays[day.workDate] = {
          workDate: day.workDate,
          startWorkloadMinutes: day.positions.startWorkloadMinutes || 0,
          normHours: day.positions.normHours,
          deltaTime: day.positions.deltaTime,
          datesToCheck: day.positions.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        };
      }
    }

    return {
      executer: {
        id: item.responsibleInfo.id,
        label: item.responsibleInfo?.login || item.responsibleInfo?.name,
        // ID ERP не совпадает с Board ID: сохраняем табель для штатного сопоставления.
        ...(typeof item.responsibleInfo?.tabel === 'string'
          ? { tabel: item.responsibleInfo.tabel }
          : {})
      },
      operations: item.operationWorkload.map(getOperation),
      days: mergeWorkloadWorkdays(Object.values(aggregateDays), item.workdays)
    };
  };

  onScopeDispose(() => {
    // Ответы запросов размонтированного блока больше не применяются.
    requestRevision++;
  });

  return {
    state,
    fetchWorkload,
    fetchNextDays
  };
};

export default useWorkloadTable;
