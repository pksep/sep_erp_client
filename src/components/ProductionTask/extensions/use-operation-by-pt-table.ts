import useProductionTask from '@/api/production-task';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableItemAbstact,
  IOperationByPtTableItem,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  IgetTaskByOperations,
  ITaskByOperations,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { reactive } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';

const useOperationByPtTable = (options?: IExtenstionOptions) => {
  const { fetchTaskByOperation: fetchTaskByOperationApi } = useProductionTask();

  const state = reactive<{
    items: IOperationByPtTableItem[];
    isFetchError: boolean;
  }>({
    items: [],
    isFetchError: false
  });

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
    // Скрываем предыдущую ошибку перед повторной попыткой загрузки.
    state.isFetchError = false;

    const func = async (): Promise<IgetTaskByOperations | null> => {
      const res = await fetchTaskByOperationApi(
        id,
        type,
        operationId,
        productionId
      );

      if (!res) {
        // Показываем штатное уведомление при пустом ответе API.
        showMessage('', 'Не удалось загрузить операции по ПЗ', 'e');
        state.isFetchError = true;
        return null;
      }

      const ptMap = new Map<number, ITaskByOperations[]>();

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
      // Отмененный запрос не должен отображаться как ошибка таблиц.
      if (isAbortError(error)) return null;

      // Сохраняем текущие строки и включаем возможность повторного запроса.
      state.isFetchError = true;
      return null;
    }
  };

  /** Собирает строку ПЗ вместе с глобальным приоритетом для равных дат. */
  const getItem = (
    item: ITaskByOperations,
    operations: ITaskByOperations[]
  ): IOperationByPtTableItem => {
    return {
      id: item.productionTaskId,
      // Старый ответ без индекса сохраняет исходный относительный порядок.
      globalOrderIndex:
        'globalOrderIndex' in item && item.globalOrderIndex != null
          ? Number(item.globalOrderIndex)
          : null,
      orderedByPt: item.quantity,
      operations: operations.map(operation => getOperation(operation))
    };
  };

  const getOperation = (
    item: ITaskByOperations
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
      operationPosId: item.operationPositionId,
      complited: +item.countCreated,
      startTime: item.startTime?.toString(),
      typeOperationId: +item.name,
      productionOperationId: item.productionOperationId,
      plannedTime: item.calculateNeedsTime,
      name: item.fullName,
      requiredTime: item.planReadyTime?.toString(),
      timeToPrepare: worksHors(item),
      type: item.type,
      calculateStartTime: item.calculateStartTime?.toString(),
      equipmentId: item.equipmentId,
      userId: item.userId,
      mainTime: item.mainTime,
      executerEntity,
      executerType
    };
  };

  return {
    state,
    fetchTaskByOperation
  };
};

export default useOperationByPtTable;
