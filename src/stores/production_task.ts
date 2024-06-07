import { Reqi } from '@/js/req';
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
  orderId: number;
  customer: 'buyer' | 'sclad';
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

type Employee = {
  id: number;
  login: string;
  tabel: string;
};

export interface IProductionTaskPositions {
  id: number;
  quantity: number;
  employes: Employee[];
}
export interface ICreateProductionTaskData {
  readonly dueDate: string;
  readonly typeWork: WorkerType;
  readonly positions: IProductionTaskPositions[];
}

interface IGetProductionTaskPafination {
  page: number;
}

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: [],
    _planProductionTaskMo: [],
    _planProductionTaskAss: [],
    _productionTask: [],
    _countProductionTask: 0
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems,
    getProductionTaskMo: state => state._planProductionTaskMo,
    getProductionTaskAss: state => state._planProductionTaskAss,
    getProductionTask: state => state._productionTask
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
    refreshPlanProductionTask(result, wType: WorkingType) {
      wType === WorkingType.ass
        ? (this._planProductionTaskAss = result)
        : (this._planProductionTaskMo = result);
    },
    refreshOnlineBoardItems(result) {
      this._onlineBoardItems = result || [];
    },
    refreshProductionTask(result) {
      this._productionTask = this._productionTask.concat(result.rows);
      this._countProductionTask = result.count;
    }
  }
});
