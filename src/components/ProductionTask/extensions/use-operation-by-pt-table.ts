import useProductionTask from '@/api/production-task';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableItemAbstact,
  IGetTaskByOperationsWithDelays,
  IOperationByPtTableItem,
  IOperationTableByPtOperation,
  ITaskByOperationsWithDelays
} from '@/components/ProductionTask/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  IgetTaskByOperations,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { reactive } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';
import { getOperationDateNeighbours } from '@/utils/date/get-operation-date-alert';

const useOperationByPtTable = (options?: IExtenstionOptions) => {
  const { fetchTaskByOperation: fetchTaskByOperationApi } = useProductionTask();

  const state = reactive<{
    items: IOperationByPtTableItem[];
    isFetchError: boolean;
  }>({
    items: [],
    isFetchError: false
  });
  let requestVersion = 0;

  /**
   * Загружает основную операцию и остальной технологический процесс по ПЗ.
   * @param id Идентификатор производственной сущности.
   * @param type Тип производства сущности.
   * @param operationId Идентификатор технологической операции.
   * @param productionId Идентификатор выбранного производственного задания.
   */
  const fetchTaskByOperation = async (
    id: number,
    type: StockOrderType,
    operationId: number,
    productionId?: number
  ): Promise<any | null> => {
    // Фиксируем поколение запроса, чтобы поздний ответ не заменил новые данные.
    const currentRequestVersion = ++requestVersion;

    // Скрываем предыдущую ошибку перед повторной попыткой загрузки.
    state.isFetchError = false;

    const func = async (): Promise<IgetTaskByOperations | null> => {
      const res = (await fetchTaskByOperationApi(
        id,
        type,
        operationId,
        productionId
      )) as IGetTaskByOperationsWithDelays;

      if (currentRequestVersion !== requestVersion) {
        // Игнорируем ответ запроса, сброшенного или замененного новым.
        return null;
      }

      if (!res) {
        // Показываем штатное уведомление при пустом ответе API.
        showMessage('', 'Не удалось загрузить операции по ПЗ', 'e');
        state.isFetchError = true;
        return null;
      }

      const ptMap = new Map<number, ITaskByOperationsWithDelays[]>();

      res.allOperationPositions.forEach(item => {
        if (!ptMap.has(item.productionTaskId)) {
          ptMap.set(item.productionTaskId, []);
        }

        ptMap.get(item.productionTaskId)?.push(item);
      });

      // Формируем строки остальных операций только после успешного ответа.
      const items: IOperationByPtTableItem[] = [];
      for (const operations of ptMap.values()) {
        // Группируем операции внутри одного производственного задания.
        items.push(getItem(operations[0], operations));
      }

      // Успешный пустой ответ корректно очищает старый технологический процесс.
      state.items = items;

      return res;
    };

    try {
      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    } catch (error) {
      if (currentRequestVersion !== requestVersion) {
        // Ошибка устаревшего запроса не относится к текущему состоянию таблицы.
        return null;
      }

      // Отмененный запрос не должен отображаться как ошибка таблиц.
      if (isAbortError(error)) return null;

      // Сохраняем текущие строки и включаем возможность повторного запроса.
      state.isFetchError = true;
      return null;
    }
  };

  /**
   * Очищает таблицу и инвалидирует незавершенный запрос операций по ПЗ.
   */
  const resetOperationByPtTable = (): void => {
    // Следующий ответ предыдущего поколения больше не сможет изменить таблицу.
    requestVersion += 1;
    state.items = [];
    state.isFetchError = false;
  };

  /** Собирает строку ПЗ вместе с глобальным приоритетом для равных дат. */
  const getItem = (
    item: ITaskByOperationsWithDelays,
    operations: ITaskByOperationsWithDelays[]
  ): IOperationByPtTableItem => {
    return {
      id: item.productionTaskId,
      // Старый ответ без индекса сохраняет исходный относительный порядок.
      globalOrderIndex:
        'globalOrderIndex' in item && item.globalOrderIndex != null
          ? Number(item.globalOrderIndex)
          : null,
      parentProductionTaskId: item.parentProductionTaskId ?? null,
      transferableQuantity: Math.max(0, Number(item.quantity || 0) - 1),
      orderedByPt: item.quantity,
      operations: operations.map(operation =>
        getOperation(operation, operations)
      )
    };
  };

  /** Сохраняет оба ресурса, даты операции и границу предыдущей операции того же ПЗ. */
  const getOperation = (
    item: ITaskByOperationsWithDelays,
    operations: ITaskByOperationsWithDelays[]
  ): IOperationTableByPtOperation => {
    let executerEntity: IExecutiveTableItemAbstact | null = null;
    let executerType: ExecutiveTypeEnum = ExecutiveTypeEnum.user;

    if (item.type === StockOrderType.metall) {
      if (item.equipmentId) {
        executerEntity = {
          id: item.equipmentId,
          label: item.equipmentName
        };
      }

      executerType = ExecutiveTypeEnum.equipment;
    } else if (item.type === StockOrderType.ass) {
      if (item.userId) {
        executerEntity = {
          id: item.userId,
          label: item.userLogin
        };
      }

      executerType = ExecutiveTypeEnum.user;
    }

    return {
      id: item.operationId,
      workStartCalcType: item.workStartCalcType,
      isManualStartTime: item.isManualStartTime,
      isRelevant: item.isRelevant,
      assignments: item.assignments,
      operationPosId: item.operationPositionId,
      complited: +item.countCreated,
      startTime: item.startTime?.toString(),
      // Граница остаётся общей для всех назначений этой операции.
      previousOperationEndTime: getOperationDateNeighbours(item, operations)
        .previous?.calculateNeedsTime,
      typeOperationId: +item.name,
      productionOperationId: item.productionOperationId,
      plannedTime: item.calculateNeedsTime?.toString() || null,
      name: item.fullName,
      requiredTime: item.planReadyTime?.toString(),
      timeToPrepare: worksHors(item),
      type: item.type,
      calculateStartTime: item.calculateStartTime?.toString(),
      workStartReadinessDelay: item.workStartReadinessDelay,
      startTimeDelay: item.startTimeDelay,
      calculatedStartTimeDelay: item.calculatedStartTimeDelay,
      productionDelay: item.productionDelay,
      equipmentId: item.equipmentId,
      equipmentName: item.equipmentName,
      userId: item.userId,
      userLogin: item.userLogin,
      mainTime: item.mainTime,
      executerEntity,
      executerType
    };
  };

  return {
    state,
    fetchTaskByOperation,
    resetOperationByPtTable
  };
};

export default useOperationByPtTable;
