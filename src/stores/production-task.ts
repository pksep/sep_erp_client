import serverApi from '@/utils/api/server-api';
import useProductionTask from '@/api/production-task';
import { defineStore } from 'pinia';
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';

import {
  ChangeDueDateDto,
  CreateProductionOperationPosZodType,
  CreateProductionTaskDtoZodType,
  GetDeficitsDetalByProductionTaskDtoZodType,
  GetPercentCreatedByProductionTasksDtoZodType,
  GetProductionTaskByEquipmentDtoZodType,
  GetProductionTaskByUserDtoZodType,
  GetResultWorksDtoZodType,
  GetTOperationsListDtoZodType,
  IGetDeficitsDetalByProductionTask,
  IPaginationReturnData,
  ITotalTimeForOnlineBoard,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelProductionTask,
  OnlineBoardWorkingDtoZodType,
  ProductionTaskByEntityDtoZodType,
  QueueResponseType,
  ResultWorksData,
  SetStartTimeDtoZodType,
  UpdateProductionTaskDtoZodType
} from '@pksep/zod-shared';

const productionTaskApi = useProductionTask();

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: [],
    _onlineBoardCount: 0,
    _onlineBoardProductionItems: [],
    _onlineBoardProductionCount: 0,
    _onlineBoardProductionMOItems: [],
    _onlineBoardProductionMOCount: 0,
    _planSelected: [],
    _countOnlineBoardReandessToComplectation: 0,
    _countOnlineBoardProductionReandessToComplectation: 0
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems,
    getOnlineBoardCount: state => state._onlineBoardCount,
    getOnlineBoardProductionItems: state => state._onlineBoardProductionItems,
    getOnlineBoardProductionCount: state => state._onlineBoardProductionCount,
    getOnlineBoardProductionMOItems: state =>
      state._onlineBoardProductionMOItems,
    getOnlineBoardProductionMOCount: state =>
      state._onlineBoardProductionMOCount,
    getPlanSelected: state => state._planSelected,
    getOnlineBoardReandessToComplectation: state =>
      state._countOnlineBoardReandessToComplectation,
    getOnlineBoardProductionReandessToComplectation: state =>
      state._countOnlineBoardProductionReandessToComplectation
  },
  actions: {
    /** Загружает страницу основной онлайн-доски. */
    async fetchOnlineBoardItems(data: OnlineBoardWorkingDtoZodType): Promise<
      IPaginationReturnData<ModelMetaloworking | ModelAssemble> & {
        complect: number[];
        resultTime: ITotalTimeForOnlineBoard;
      }
    > {
      // Загружаем страницу через готовый метод API.
      const result = await productionTaskApi.fetchOnlineBoard(data);
      if (!result) return null;

      if (data.page === 0 && !data.isComplect)
        this._countOnlineBoardReandessToComplectation =
          result.complect?.length || 0;

      if (data.page) {
        this.pushOnlineBoardItems(result.rows);
      } else {
        this.refreshOnlineBoardItems(result.rows, result.count);
      }
      return result;
    },

    /** Загружает страницу производственной онлайн-доски. */
    async fetchOnlineBoardProductionItems(
      data: OnlineBoardWorkingDtoZodType
    ): Promise<
      IPaginationReturnData<ModelMetaloworking | ModelAssemble> & {
        complect: number[];
        resultTime: ITotalTimeForOnlineBoard;
      }
    > {
      // Сохраняем отдельный маршрут производственной доски.
      const result = await productionTaskApi.fetchOnlineBoardProduction(data);
      if (!result) return null;

      if (data.page === 0 && !data.isComplect)
        this._countOnlineBoardProductionReandessToComplectation =
          result.complect?.length || 0;

      if (data.page) {
        this.pushOnlineBoardProductionItems(result.rows, result.count);
      } else {
        this.refreshOnlineBoardProductionItems(result.rows, result.count);
      }

      return result;
    },

    /** Загружает дефицит деталей для производственной доски. */
    async fetchOnlineBoardProductionMOItems(
      data: GetDeficitsDetalByProductionTaskDtoZodType
    ): Promise<
      IPaginationReturnData<IGetDeficitsDetalByProductionTask> & {
        time: ITotalTimeForOnlineBoard;
        complect: number[];
      }
    > {
      // Получаем дефицит деталей из существующего API-метода.
      const result = await productionTaskApi.fetchOnlineBoardProductionMO(data);
      if (!result) return null;

      if (data.page) {
        this.pushOnlineBoardProductionMOItems(result.rows, result.count);
      } else {
        this.refreshOnlineBoardProductionMOItems(result.rows, result.count);
      }

      return result;
    },
    /** Создаёт ПЗ и передаёт причину отказа сервера вызывающей форме. */
    async fetchCreateProductionTask(
      data: CreateProductionTaskDtoZodType
    ): Promise<ModelProductionTask> {
      // Общий API-клиент сохраняет сообщение проверки принадлежности операций.
      const result = await serverApi.post<
        QueueResponseType<ModelProductionTask>
      >('/production-task/', data, { parsed: true });
      if (!result) return null;

      // Контракт очереди должен содержать созданное задание в поле data.
      if (typeof result !== 'object' || !('data' in result)) {
        throw new Error('Некорректный ответ при создании ПЗ');
      }

      return result.data;
    },

    /**
     * Архивирует ПЗ и меняет локальный статус только после успешного ответа.
     * @param productionTaskId Идентификатор производственного задания.
     */
    async fetchBanProductionTask(productionTaskId: number): Promise<void> {
      await serverApi.delete(`/production-task/ban/${productionTaskId}`, {
        parsed: true
      });

      // Ошибки 4xx/5xx передаются вызывающей таблице до её перезагрузки.
    },
    /**
     * Меняем дату готовности для ПЗ
     * @param data
     * @returns
     */
    async fetchUpdateDueDateProductionTask(
      data: ChangeDueDateDto
    ): Promise<ModelProductionTask> {
      // Меняем срок через прежний серверный endpoint.
      const result =
        await productionTaskApi.fetchUpdateProductionTaskDueDate(data);

      return result;
    },
    /** Обновляет производственное задание. */
    async fetchUpdateProductionTask(
      data: UpdateProductionTaskDtoZodType
    ): Promise<ModelProductionTask> {
      // Передаём обновление производственного задания в API-слой.
      const result = await productionTaskApi.fetchUpdateProductionTask(data);

      return result;
    },
    /** Загружает задачи сотрудника и прежний выбор плана. */
    async fetchGetTaskByUser(
      data: GetProductionTaskByUserDtoZodType
    ): Promise<
      Awaited<ReturnType<typeof productionTaskApi.fetchGetTaskByUser>> | false
    > {
      // Используем тот же запрос к серверу через готовый API-метод.
      const result = await productionTaskApi.fetchGetTaskByUser(data, false);
      if (!result) return false;

      // Поле отсутствует в текущем контракте сервера; сохраняем прежнюю мутацию.
      this.setSelectedPlan(
        'workingPosition' in result ? result.workingPosition : undefined
      );
      return result;
    },

    /** Устанавливает время начала работы сотрудника. */
    async setStartTime(
      data: SetStartTimeDtoZodType
    ): Promise<Awaited<
      ReturnType<typeof productionTaskApi.fetchSetStartTimeByUserId>
    > | null> {
      // Сервер сохраняет время и пересчитывает связанные позиции.
      const result = await productionTaskApi.fetchSetStartTimeByUserId(data);

      return result;
    },

    /** Возвращает сохранённое время начала работы сотрудника. */
    async getStartTime(
      userId: number
    ): Promise<Awaited<
      ReturnType<typeof productionTaskApi.fetchGetStartTimeByUserID>
    > | null> {
      // Вызываем существующий API-метод чтения времени.
      const result = await productionTaskApi.fetchGetStartTimeByUserID(userId);

      return result;
    },

    /** Загружает задачи оборудования и прежний выбор плана. */
    async fetchGetTaskByEquipment(
      data: GetProductionTaskByEquipmentDtoZodType
    ): Promise<
      | Awaited<ReturnType<typeof productionTaskApi.fetchGetTaskByEquipment>>
      | false
    > {
      // Используем прежний маршрут через готовый API-метод.
      const result = await productionTaskApi.fetchGetTaskByEquipment(
        data,
        false
      );
      if (!result) return false;

      // Поле отсутствует в текущем контракте сервера; сохраняем прежнюю мутацию.
      this.setSelectedPlan(
        'workingPosition' in result ? result.workingPosition : undefined
      );
      return result;
    },

    /** Возвращает потребность по производственному заданию. */
    async fetchNeedsByProductionTask(
      data: GetPercentCreatedByProductionTasksDtoZodType
    ): Promise<number> {
      // Готовый API-метод использует тот же маршрут потребности.
      const result = await productionTaskApi.fetchNeedsByProductionTask(data);
      if (!result) return 0;

      return result;
    },
    /** Возвращает процент готовности ПЗ. */
    async fetchCalculatePercentByProductionTask(
      data: GetPercentCreatedByProductionTasksDtoZodType,
      productionTaskId?: number | null,
      requiredQuantity?: number | null
    ): Promise<number> {
      // Шапка и строки пути используют одно выбранное ПЗ.
      const result = await productionTaskApi.fetchProductionTaskPercent(
        data,
        productionTaskId,
        requiredQuantity
      );
      if (!result) return 0;

      return result;
    },
    /** Возвращает количество производственных заданий. */
    async fetchGetTaskCount(): Promise<number> {
      // Получаем общий счётчик через API-слой.
      const result = await productionTaskApi.fetchProductionTaskCount();
      return result;
    },
    /** Возвращает ПЗ по идентификатору. */
    async fetchProductionTaskById(
      productionTaskId: number
    ): Promise<
      Awaited<ReturnType<typeof productionTaskApi.fetchProductionTaskById>>
    > {
      // Переиспользуем существующий метод получения одной задачи.
      const result =
        await productionTaskApi.fetchProductionTaskById(productionTaskId);
      return result;
    },

    /** Загружает типы операций выбранных ПЗ. */
    async fetchTOpeartionList(
      data: GetTOperationsListDtoZodType
    ): Promise<IGetOperarationListResponse[]> {
      // API-метод сохраняет прежнюю сериализацию массива через запятую.
      const result = await productionTaskApi.fetchTOperationsList(data);

      return result;
    },

    /** Загружает результаты работ за период. */
    async fetchGetResultWorks(
      data: GetResultWorksDtoZodType
    ): Promise<ResultWorksData[]> {
      // Передаём фильтры результата работ без изменения.
      const result =
        await productionTaskApi.fetchProductionTaskResultWorks(data);
      return result;
    },
    /** Загружает производственные задания сущности. */
    async fetchByEntity(
      data: ProductionTaskByEntityDtoZodType
    ): Promise<IProductionTaskByEntity[]> {
      // Используем готовый маршрут списка по сущности.
      const result = await productionTaskApi.fetchProductionTasksByEntity(data);
      return result;
    },
    /**
     * Загружает ПЗ непосредственных производственных родителей сущности.
     */
    async fetchByFirstLevelParents(
      data: ProductionTaskByEntityDtoZodType
    ): Promise<IProductionTaskByEntity[]> {
      // Передаем тот же DTO, что используется для списка ПЗ самой сущности.
      const result =
        await productionTaskApi.fetchProductionTasksByFirstLevelParents(data);

      // Сервер сохраняет исходный формат ModelProductionTask[].
      return result;
    },
    /**
     * Добавляем позиции в ПЗ
     * @param data
     * @returns
     */
    async addingProductionTaskPositions(
      data: CreateProductionOperationPosZodType
    ): Promise<boolean | null> {
      // Серверная очередь возвращает выполненную операцию в data.
      const result =
        await productionTaskApi.fetchAddingProductionTaskPosition(data);

      return result.data;
    },
    /** Обновляет позицию операции ПЗ через серверную очередь. */
    async updateProductionTaskPositions(
      data: CreateProductionOperationPosZodType
    ): Promise<boolean | null> {
      // Сохраняем прежнее извлечение результата из data.
      const result =
        await productionTaskApi.fetchUpdateProductionTaskPositions(data);

      return result.data;
    },
    /** Архивирует позицию операции ПЗ. */
    async deleteProductionTaskPositions(
      id: number
    ): Promise<Awaited<
      ReturnType<typeof productionTaskApi.fetchDeleteProductionTaskPosition>
    > | null> {
      // Используем существующее серверное событие архивирования.
      const result =
        await productionTaskApi.fetchDeleteProductionTaskPosition(id);

      return result;
    },
    refreshOnlineBoardItems(
      result: ModelMetaloworking[] | ModelAssemble[],
      count = 0
    ) {
      this._onlineBoardItems = result || [];
      this._onlineBoardCount = count;
    },
    pushOnlineBoardItems(result: ModelMetaloworking[] | ModelAssemble[]) {
      this._onlineBoardItems = this._onlineBoardItems.concat(result);
      if (result.length === 0) {
        this._onlineBoardCount = this._onlineBoardItems.length;
      }
    },
    refreshOnlineBoardProductionItems(
      result: ModelMetaloworking[] | ModelAssemble[],
      count = 0
    ) {
      this._onlineBoardProductionItems = result || [];
      this._onlineBoardProductionCount = count;
    },
    pushOnlineBoardProductionItems(
      result: ModelMetaloworking[] | ModelAssemble[]
    ) {
      this._onlineBoardProductionItems =
        this._onlineBoardProductionItems.concat(result);
      if (result.length === 0) {
        this._onlineBoardProductionCount = 0;
      }
    },
    refreshOnlineBoardProductionMOItems(
      result: ModelMetaloworking[] | ModelAssemble[],
      count = 0
    ) {
      this._onlineBoardProductionMOItems = result || [];
      this._onlineBoardProductionMOCount = count;
    },
    pushOnlineBoardProductionMOItems(
      result: ModelMetaloworking[] | ModelAssemble[]
    ) {
      this._onlineBoardProductionMOItems =
        this._onlineBoardProductionMOItems.concat(result);
      if (result.length === 0) {
        this._onlineBoardProductionMOCount = 0;
      }
    },
    clearOnlineBoardProductionItems() {
      this._onlineBoardProductionItems = [];
      this._onlineBoardProductionCount = 0;
    },
    clearOnlineBoardItems() {
      this._onlineBoardItems = [];
      this._onlineBoardCount = 0;
    },
    clearOnlineBoardProductionMOItems() {
      this._onlineBoardProductionMOItems = [];
      this._onlineBoardProductionMOCount = 0;
    },
    setSelectedPlan(selectedPlan: any) {
      this._planSelected = selectedPlan;
    },

    /**
     * Удаляет отметку из ПЗ
     * @param markId
     * @param taksId
     * @returns
     */
    deleteMarkInOnlineBoardItem(markId: number, taksId: number): void {
      const task = this._onlineBoardItems.find(el => el.id === taksId);

      if (!task) return;

      const operation = task.operations.find(operation =>
        operation.marks.find(mark => mark.id === markId)
      );

      if (!operation) return;

      operation.marks = operation.marks.filter(mark => mark.id !== markId);

      operation.markCreated = operation.marks.reduce((acc, mark) => {
        if (!mark.ban) return (acc += mark.kol);
      }, 0);
    },

    /**
     * Обновляет операции в онлайн табло по новым операциям
     * @param newOperations
     * @param taskId
     * @returns
     */
    updateOnlineBoardItemOperation(
      newOperations: ModelOperation[],
      taskId: number
    ): void {
      const task = this._onlineBoardItems.find(el => el.id === taskId);
      if (!task) return;

      task.operations = task.operations.map(operation => {
        const newOperation = newOperations.find(el => el.id === operation.id);
        if (!newOperation)
          return {
            ...operation
          };

        operation.marks = newOperation.marks;

        const markCreated = newOperation.marks.reduce((acc, mark) => {
          if (!mark.ban) return (acc += mark.kol);
        }, 0);

        return {
          ...operation,
          markCreated:
            markCreated >= task.actualCount ? task.actualCount : markCreated
        };
      });
    },

    /**
     * Обновляет операции в онлайн табло ПЗ по новым операциям
     * @param newOperations
     * @param productionId
     * @returns
     */
    updateOnlineBoardProductionItemOpeartion(
      newOperations: ModelOperation[],
      productionId: number
    ): void {
      // Получаем массив ПЗ с обновленными операциями
      const items = this._onlineBoardProductionItems.filter(item =>
        item.production.find(production => production.id === productionId)
      );
      if (productionId === 0) return;

      // Получаем массив сущностей с обновленными операциями
      const productions = [];

      items.forEach(item => {
        const production = item.production.find(el => el.id === productionId);
        if (!production) return;

        productions.push(production);
      });

      for (const production of productions) {
        production.operations = production.operations.map(operation => {
          const newOperation = newOperations.find(el => el.id === operation.id);
          if (!newOperation)
            return {
              ...operation
            };

          operation.marks = newOperation.marks;

          const markCreated = newOperation.marks.reduce((acc, mark) => {
            if (!mark.ban) return (acc += mark.kol);
          }, 0);

          return {
            ...operation,
            markCreated
          };
        });
      }
    }
  }
});
