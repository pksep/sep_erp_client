import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  AddingProductionTaskDto,
  GetResultWorksDto,
  GetTOperationsListDto,
  ICreateProductionTaskData,
  IGetOperarationListResponse,
  IGetProductionTaskPafination,
  IGetTaskByUser,
  IOnlineBoardData,
  IPlanProductionTaskData,
  IUpdateMarks,
  IUpdateProductionTaskData,
  IUpdateStatusProductionTaskData,
  ProductionTaskByEntityDto,
  ProductionTaskByTypeOperatoinDto
} from '@/stores/interfaces/production-task';
import { IUnicalUsers, StockOrderType } from '@sep-erp-server/zod-shared';

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: [],
    _planProductionTaskMo: [],
    _planProductionTaskAss: [],
    _planSelected: [],
    _productionTask: [],
    _countProductionTask: 0,
    _allTaskForAllUser: []
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems,
    getProductionTaskMo: state => state._planProductionTaskMo,
    getProductionTaskAss: state => state._planProductionTaskAss,
    getProductionTask: state => state._productionTask,
    getProductionTaskCount: state => state._countProductionTask,
    getPlanSelected: state => state._planSelected,
    getAllTaskForAllUser: state => state._allTaskForAllUser
  },
  actions: {
    async fetchOnlineBoardItems(data: IOnlineBoardData) {
      const result = await Reqi(`api/online-board/list`, {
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
    async fetchOnlineBoardProductionItems(data: IOnlineBoardData) {
      const result = await Reqi(`api/online-board/production/list`, {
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
      const result = await Reqi(`api/production-task/by-plan`, {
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
    async fetchCreateProductionTask(data: ICreateProductionTaskData) {
      const result = await Reqi(`api/production-task/`, {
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
    async fetchGetProductionTaskPagination(data: IGetProductionTaskPafination) {
      const result = await Reqi(`api/production-task/list`, {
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
    async fetchUpdateStatusProductionTask(
      data: IUpdateStatusProductionTaskData
    ) {
      const result = await Reqi(`api/production-task/status`, {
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
    async fetchUpdateProductionTask(data: IUpdateProductionTaskData) {
      const result = await Reqi(`api/production-task/`, {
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
      const result = await Reqi(`api/production-task/by-user`, {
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
    async fetchGetTaskCount() {
      const result = await Reqi(`api/production-task/count`);
      return result;
    },
    async fetchProductionTaskById(productionTaskId: number) {
      const result = await Reqi(
        `api/production-task/by-id/${productionTaskId}`
      );
      return result;
    },
    async fetchGetTaskForAllUser() {
      const result = await Reqi(`api/production-task/for-all-users`);
      if (result) this.refreshAllTaskForAllUser(result);

      return result;
    },
    async fetchUpdateMarks(data: IUpdateMarks) {
      const result = await Reqi(`api/production-task/update-marks`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      return result;
    },
    async fetchTOpeartionList(
      data: GetTOperationsListDto
    ): Promise<IGetOperarationListResponse[]> {
      const result = await Reqi(`api/production-task/toperations-list`, {
        query: data
      });

      return result;
    },
    async fetchGetTaskByTOperation(data: ProductionTaskByTypeOperatoinDto) {
      const result = await Reqi(`api/production-task/by-toperation`, {
        query: data
      });
      return result;
    },
    async fetchGetResultWorks(data: GetResultWorksDto): Promise<IUnicalUsers> {
      const result = await Reqi(`api/production-task/result-works`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return result;
    },
    async fetchByEntity(data: ProductionTaskByEntityDto) {
      const result = await Reqi(`api/production-task/by-entity`, {
        query: data
      });
      return result;
    },
    /**
     * Добавляем позиции в ПЗ
     * @param data
     * @returns
     */
    async addingProductionTask(data: AddingProductionTaskDto) {
      const result = await Reqi(`api/production-task/add-items`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return result;
    },
    refreshPlanProductionTask(result: any, wType: StockOrderType) {
      wType === StockOrderType.ass
        ? (this._planProductionTaskAss = result)
        : (this._planProductionTaskMo = result);
    },
    refreshOnlineBoardItems(result: any) {
      this._onlineBoardItems = result || [];
    },
    cleanProductionTask() {
      this._productionTask = [];
    },
    refreshProductionTask(result: any) {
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
    setSelectedPlan(selectedPlan: any) {
      this._planSelected = selectedPlan;
    },
    refreshAllTaskForAllUser(result: any) {
      this._allTaskForAllUser = result;
    },
    addItemsForGoals(newItem: any, type: StockOrderType) {
      const items =
        type === StockOrderType.ass
          ? this._planProductionTaskAss
          : this._planProductionTaskMo;

      items.push(newItem);
    },
    removeItemsForGoals(removeItem: any, type: StockOrderType) {
      if (type === StockOrderType.ass) {
        this._planProductionTaskAss = this._planProductionTaskAss.filter(
          el => el.id !== removeItem.id
        );
      }

      if (type === StockOrderType.metall) {
        this._planProductionTaskMo = this._planProductionTaskMo.filter(
          el => el.id !== removeItem.id
        );
      }
    }
  }
});
