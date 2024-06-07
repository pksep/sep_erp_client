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

interface IProductionTaskData {
  workingType: WorkingType;
  onlyDeficit?: boolean;
  searchStr?: string;
  byParents?: IFiltersByParents;
  byOrder?: IFiltersByByOrder;
}

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: [],
    _planProductionTaskMo: [],
    _planProductionTaskAss: []
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems,
    getProductionTaskMo: state => state._planProductionTaskMo,
    getProductionTaskAss: state => state._planProductionTaskAss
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
    async fetchPlanForProductionTask(data: IProductionTaskData) {
      const result = await Reqi(`api/production-task/get-list`, {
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
    refreshPlanProductionTask(result, wType: WorkingType) {
      wType === WorkingType.ass
        ? (this._planProductionTaskAss = result)
        : (this._planProductionTaskMo = result);
    },
    refreshOnlineBoardItems(result) {
      this._onlineBoardItems = result || [];
    }
  }
});
