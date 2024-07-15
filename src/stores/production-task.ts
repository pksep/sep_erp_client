import { Reqi } from '@/js/req';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { defineStore } from 'pinia';

export enum WorkingType {
  ass = 'ass',
  metall = 'metall'
}

interface IFiltersByParents {
  productIds: number[];
  cbedIds: number[];
  detalIds: number[];
}

interface IFiltersByByOrder {
  orderId: number | number[];
  customer: OrderTypeEnum;
}

interface IOnlineBoardData {
  workingType: WorkingType;
  typeOperationId: number;
  employeId: number;
  searchStr: string;
  byParents?: IFiltersByParents;
  byOrder?: IFiltersByByOrder;
}

interface IPlanProductionTaskData {
  workingType: WorkingType;
  onlyDeficit?: boolean;
  searchStr?: string;
  byParents?: IFiltersByParents;
  byOrder?: IFiltersByByOrder;
}

export enum StatusProductionTask {
  active = 'Действующee',
  inactive = 'Не действующee',
  archive = 'Архив'
}

export interface IUpdateStatusProductionTaskData {
  productionTaskId: number;
  status: StatusProductionTask;
}

interface IOperationPosition {
  id: number;
  tOperationId: number;
  employeeIds: number[];
}

export interface IProductionTaskPositions {
  quantity: number;
  id: number;
  operationPositions: IOperationPosition[];
}

export interface ICreateProductionTaskData {
  readonly dueDate: Date;
  readonly typeWork: WorkingType;
  readonly productionOperationPos: IProductionTaskPositions[];
}
interface IGetProductionTaskPafination {
  page: number;
  status?: StatusProductionTask;
}

interface IGetTaskByUser {
  taskId: number;
  userId: number;
}

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: [],
    _planProductionTaskMo: [],
    _planProductionTaskAss: [],
    _planSelected: [],
    _productionTask: [],
    _countProductionTask: 0
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems,
    getProductionTaskMo: state => state._planProductionTaskMo,
    getProductionTaskAss: state => state._planProductionTaskAss,
    getProductionTask: state => state._productionTask,
    getPlanSelected: state => state._planSelected
  },
  actions: {
    async fetchOnlineBoardItems(data: IOnlineBoardData) {
      const result = await Reqi(`api/online-board/get-list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;

      this.refreshOnlineBoardItems(result);
      return result;
    },
    async fetchPlanForProductionTask(data: IPlanProductionTaskData) {
      const result = await Reqi(`api/production-task/get-plan`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!result) return false;

      this.refreshPlanProductionTask(result, data.workingType);
      return result;
    },
    async createProductionTask(data: ICreateProductionTaskData) {
      const result = await Reqi(`api/production-task/create`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;

      return result;
    },
    /**
     * @fix не работает. возвращает 500 ошибку
     * @date 21.06.2024
     */
    async getProductionTaskPagination(data: IGetProductionTaskPafination) {
      const result = await Reqi(`api/production-task/get-list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!result) return false;
      this.refreshProductionTask(result);
    },
    async updateStatusProductionTask(data: IUpdateStatusProductionTaskData) {
      const result = await Reqi(`api/production-task/update-status`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;
      this.refreshStatusProductionTask(data);
    },
<<<<<<< Updated upstream
    async getTaskByUser(data: IGetTaskByUser) {
=======
    async fetchUpdateProductionTask(data: IUpdateProductionTaskData) {
      const result = await Reqi(`api/production-task/update`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      return result;
    },
    async fetchGetTaskByUser(data: IGetTaskByUser) {
>>>>>>> Stashed changes
      const result = await Reqi(`api/production-task/get-by-user`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;
      const { workingPosition } = result;

      this.setSelectedPlan(workingPosition);
      return result;
    },
    async getTaskCount() {
      const result = await Reqi(`api/production-task/get-count`);
      return result;
    },
    refreshPlanProductionTask(result, wType: WorkingType) {
      wType === WorkingType.ass
        ? (this._planProductionTaskAss = result)
        : (this._planProductionTaskMo = result);
    },
    refreshOnlineBoardItems(result) {
      this._onlineBoardItems = result || [];
    },
    cleanProductionTask() {
      this._productionTask = [];
    },
    refreshProductionTask(result) {
      this._productionTask = this._productionTask.concat(result.rows);
      this._countProductionTask = result.count;
    },
    refreshStatusProductionTask(result: IUpdateStatusProductionTaskData) {
      const findProductionTask = this._productionTask.find(
        el => el.id === result.productionTaskId
      );
      if (!findProductionTask) return;
      findProductionTask.status = result.status;
    },
    setSelectedPlan(selectedPlan) {
      this._planSelected = selectedPlan;
    }
  }
});
