import useProductionTask from '@/api/production-task';
import { WORKLOAD_PAGE_DAYS } from '@/components/ProductionTask/Workload/constants';
import {
  IUseWorkloadTableReturn,
  IWorkloadDay,
  IWorkloadFilters,
  IWorkloadItem,
  IWorkloadOperation,
  IWorkloadTableState
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  EnumSubdivision,
  IWorkloadByEntityResponse,
  IWorkloadByOperationData,
  StockOrderType
} from '@pksep/zod-shared';
import { onScopeDispose, reactive } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';

/** Загружает и подготавливает таблицу через существующий API загрузки ресурсов. */
const useWorkloadTable = (
  options?: IExtenstionOptions
): IUseWorkloadTableReturn => {
  // Используем общую точку входа без изменения серверных расчётов.
  const { fetchWorkloadByEntity } = useProductionTask();

  const state = reactive<IWorkloadTableState>({
    items: [],
    dates: [],
    pendingDates: [],
    isFetchError: false,
    isPaginating: false,
    isPaginationError: false
  });

  let filters: IWorkloadFilters | null = null;
  let requestRevision = 0;
  let isFetching = false;

  /** Формирует календарные даты партии без прибавления фиксированных часов. */
  const getPageDates = (start: Date): string[] => {
    // Календарный шаг сохраняет границы дней при смене месяца и часового пояса.
    return Array.from({ length: WORKLOAD_PAGE_DAYS }, (_, offset): string => {
      const date = new Date(start);
      date.setDate(date.getDate() + offset);

      return getFormatedDate(date).slice(0, 10);
    });
  };

  /** Запрашивает только новую партию через прежний контракт диапазона дат. */
  const fetchPage = async (
    start: Date,
    pageFilters: IWorkloadFilters
  ): Promise<IWorkloadItem[] | null> => {
    // Сохраняем прежнее преобразование календарных границ для API.
    const end = new Date(start);
    end.setDate(end.getDate() + WORKLOAD_PAGE_DAYS - 1);

    const range = getTimeForRequest({ start, end });
    const response = await fetchWorkloadByEntity({
      ...pageFilters,
      range: {
        start: getFormatedDate(range.start),
        end: getFormatedDate(range.end)
      }
    });

    return response ? response.map(getTableItem) : null;
  };

  /** Запрашивает загрузку с совместимыми фильтрами подразделения и операции. */
  const fetchWorkload = async (
    type: StockOrderType,
    subdivision?: EnumSubdivision | null,
    typeOperationId?: number | null
  ): Promise<void> => {
    // Новый набор фильтров отменяет применение незавершённой старой страницы.
    const revision = ++requestRevision;
    const pageFilters: IWorkloadFilters = {
      entityType: type,
      subdivision,
      typeOperationId
    };
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    filters = null;
    isFetching = true;
    state.isFetchError = false;
    state.isPaginationError = false;
    state.isPaginating = false;
    state.pendingDates = getPageDates(start);

    const func = async (): Promise<void> => {
      const res = await fetchPage(start, pageFilters);

      // Устаревший ответ не меняет строки, даты или ошибки нового запроса.
      if (revision !== requestRevision) return;

      if (!res) {
        // Показываем штатное уведомление при пустом ответе API.
        showMessage('', 'Не удалось загрузить данные оборудования', 'e');
        state.isFetchError = true;
        return;
      }

      state.items = res;
      state.dates = getPageDates(start);
      filters = pageFilters;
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
      !filters ||
      !lastDate ||
      state.items.length === 0
    )
      return;

    const revision = requestRevision;
    const start = new Date(`${lastDate}T00:00:00`);
    start.setDate(start.getDate() + 1);

    const dates = getPageDates(start);
    state.pendingDates = dates;
    state.isPaginating = true;
    state.isPaginationError = false;

    try {
      const pageItems = await fetchPage(start, filters);

      if (revision !== requestRevision) return;

      if (!pageItems) {
        state.isPaginationError = true;

        return;
      }

      const itemsById = new Map(
        pageItems.map(item => [item.executer.id, item])
      );

      // Состав строк и задолженность остаются снимком начальной выборки.
      state.items = state.items.map(item => {
        const nextItem = itemsById.get(item.executer.id);
        const days = new Map(item.days.map(day => [day.workDate, day]));

        for (const day of nextItem?.days || []) {
          // Дата служит ключом: повторный ответ не удваивает часы.
          days.set(day.workDate, day);
        }

        return { ...item, days: [...days.values()] };
      });
      state.dates.push(...dates);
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
  const getTableItem = (item: IWorkloadByEntityResponse): IWorkloadItem => {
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
          availableMinutes: item.workdays?.find(
            workday => workday.workDate === day.workDate
          )?.minutes,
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
      days: Object.values(aggregateDays)
    };
  };

  /** Обновляет все видимые дни после сохранения нормы, сохраняя пагинацию. */
  const refreshWorkdays = async (): Promise<void> => {
    if (!filters || !state.dates.length) return;

    const revision = ++requestRevision;
    state.isPaginating = false;
    state.pendingDates = [];
    const response = await fetchWorkloadByEntity({
      ...filters,
      range: { start: state.dates[0], end: state.dates[state.dates.length - 1] }
    }).catch(() => null);

    // Поздний ответ не перезаписывает переключённый фильтр.
    if (revision === requestRevision && response)
      state.items = response.map(getTableItem);
  };

  window.addEventListener(
    'production-resource-workday-updated',
    refreshWorkdays
  );
  onScopeDispose(() =>
    window.removeEventListener(
      'production-resource-workday-updated',
      refreshWorkdays
    )
  );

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
