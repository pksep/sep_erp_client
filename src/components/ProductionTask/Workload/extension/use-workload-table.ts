import useProductionTask from '@/api/production-task';
import {
  IUseWorkloadTableReturn,
  IWorkloadDay,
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
import { reactive } from 'vue';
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
    isFetchError: false
  });

  /** Запрашивает загрузку с совместимыми фильтрами подразделения и операции. */
  const fetchWorkload = async (
    type: StockOrderType,
    subdivision?: EnumSubdivision | null,
    typeOperationId?: number | null
  ): Promise<void> => {
    // Скрываем ошибку только таблицы загрузки перед новой попыткой.
    state.isFetchError = false;

    const func = async (): Promise<void> => {
      const yeasterday = new Date();
      yeasterday.setDate(yeasterday.getDate());
      const nextDay = new Date();
      nextDay.setDate(nextDay.getDate() + 6);

      const range = getTimeForRequest({
        start: yeasterday,
        end: nextDay
      });

      const res = await fetchWorkloadByEntity({
        entityType: type,
        range: {
          start: getFormatedDate(range.start),
          end: getFormatedDate(range.end)
        },
        subdivision,
        // API отбирает связанные ресурсы, сохраняя их полную загрузку.
        typeOperationId
      });

      if (!res) {
        // Показываем штатное уведомление при пустом ответе API.
        showMessage('', 'Не удалось загрузить данные оборудования', 'e');
        state.isFetchError = true;
        return;
      }

      state.items = res.map(getTableItem);
    };

    try {
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      return await func();
    } catch (error) {
      // Отмененный запрос не должен отображаться как ошибка таблицы.
      if (isAbortError(error)) return;

      // Сохраняем текущие строки и включаем возможность повторного запроса.
      state.isFetchError = true;
    }
  };

  const getOperation = (item: IWorkloadByOperationData): IWorkloadOperation => {
    return {
      typeOperationId: +item.typeOperationId,
      operationName: item.operationName,
      isDebt: item.debt
    };
  };

  const getTableItem = (item: IWorkloadByEntityResponse): IWorkloadItem => {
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
        label: item.responsibleInfo?.login || item.responsibleInfo?.name
      },
      operations: item.operationWorkload.map(getOperation),
      days: Object.values(aggregateDays)
    };
  };

  return {
    state,
    fetchWorkload
  };
};

export default useWorkloadTable;
