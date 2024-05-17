import Req from '../js/req';
import { defineStore } from 'pinia';

export const useOperationStore = defineStore('operation', {
  state: () => ({
    _typeOperations: [],
    _operationNewList: localStorage.getItem('newOperationItem')
      ? JSON.parse(localStorage.getItem('newOperationItem'))
      : []
  }),
  getters: {
    getTypeOperations: state => state._typeOperations,
    allOperationNewList: state => state._operationNewList
  },
  actions: {
    async createTypeOperation(data) {
      const res = await Req(`api/operation/typeoperation`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });
      const result = await res.json();
      this.addNewTypeOperation(result);
    },
    async updateTypeOperation(data) {
      await Req(`api/operation/typeoperation/update`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });
      this.getAllTypeOperations();
    },
    async getAllTypeOperations() {
      const res = await Req(`api/operation/typeoperation`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addListTypeOperations(result);
      return result;
    },
    /**
     * @param {*} data {
     *  forWorking: 'ass' || 'metall',
     *  continueNoWorking: false || true -
     *     если MO/Assembly нет в работе - то не учитываем в подсчете
     * }
     *
     * @returns
     */
    async getAllTypeOperationsStatic({
      forWorking = 'metall',
      continueNoWorking = true
    }) {
      const res = await Req(
        `api/operation/typeoperation/static/${forWorking}/${continueNoWorking}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      this.addListTypeOperations(result);
      return result;
    },
    async deleteTypeOperation(id) {
      const res = await Req(`api/operation/typeoperation/${id}`, {
        method: 'delete'
      });
      const result = await res.json();
      this.deleteTypeOperationMutation(id);
      return result;
    },
    async fetchOneOperationById(id) {
      const res = await Req(`api/operation/operation/get/${id}`);

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async updateOperationTech(data) {
      const res = await Req(`api/operation/operation/up/tech`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          ...data
        })
      });

      if (!res.ok) return false;
      const result = await res.json();
      this.updateOperationToList(result);
    },
    async banOperation(id) {
      const res = await Req(`api/operation/operation/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;
      this.banOperationMuttation(id);
    },
    async createOperation({ commit }, data) {
      const res = await Req(`api/operation/operation`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      commit('addNewOperationToList', result);
    },
    async updateOperation(data) {
      const res = await Req(`api/operation/operation/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      this.updateOperationToList(result);
    },
    addNewTypeOperation(to) {
      this._typeOperations.push(to);
    },
    addListTypeOperations(operations) {
      this._typeOperations = operations;
    },
    deleteTypeOperationMutation(id) {
      this._typeOperations = this._typeOperations.filter(to => to.id != id);
    },
    addNewOperationToList(operation) {
      this._operationNewList.push(operation);
      localStorage.setItem(
        'newOperationItem',
        JSON.stringify(this._operationNewList)
      );
    },
    banOperationMuttation(id) {
      this._operationNewList = this._operationNewList.filter(op => op.id != id);
      localStorage.setItem(
        'newOperationItem',
        JSON.stringify(this._operationNewList)
      );
    },
    allOperationMutations(data) {
      this._operationNewList = data;
      localStorage.setItem(
        'newOperationItem',
        JSON.stringify(this._operationNewList)
      );
    },
    /**
     * parametrs.inx: number;
     * parametrs.positionTo: "top" || "bottom"
     */
    movingOperation(parametrs) {
      const variable = this._operationNewList[parametrs.inx];
      if (!variable) return false;
      if (
        parametrs.positionTo == 'top' &&
        this._operationNewList[parametrs.inx - 1]
      ) {
        this._operationNewList[parametrs.inx] =
          this._operationNewList[parametrs.inx - 1];
        this._operationNewList[parametrs.inx - 1] = variable;
      }
      if (
        parametrs.positionTo == 'bottom' &&
        this._operationNewList[parametrs.inx + 1]
      ) {
        this._operationNewList[parametrs.inx] =
          this._operationNewList[parametrs.inx + 1];
        this._operationNewList[parametrs.inx + 1] = variable;
      }
      localStorage.setItem(
        'newOperationItem',
        JSON.stringify(this._operationNewList)
      );
    },
    updateOperationToList(operation) {
      for (let inx = 0; inx < this._operationNewList.length; inx++) {
        if (this._operationNewList[inx].id == operation.id)
          this._operationNewList[inx] = operation;
      }
      localStorage.setItem(
        'newOperationItem',
        JSON.stringify(this._operationNewList)
      );
    },
    removeOperationStorage() {
      this._operationNewList = [];
      localStorage.setItem('newOperationItem', this._operationNewList);
    }
  }
});
