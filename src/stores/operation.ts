import { showMessage } from '@/utils';
import Req, { Reqi } from '@/utils/req';
import {
  CreateTypeOperationDto,
  movingPositionsInArray,
  UpCreateOperationDto,
  UpdateTypeOperationDto,
  UpOperationTechDto
} from '@sep-erp-server/zod-shared';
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
    async createTypeOperation(data: CreateTypeOperationDto) {
      const res = await Req(`api/operation/typeoperation`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });
      const result = await res.json();

      if (!res.ok) {
        this.getAllTypeOperations();
        return showMessage('', result.message, 'e');
      }
      this.addNewTypeOperation(result);
    },
    async checkNameExisting(data): Promise<number> {
      const res = await Req(`api/operation/name/unique`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      return result;
    },
    async updateTypeOperation(data: UpdateTypeOperationDto) {
      const res = await Req(`api/operation/typeoperation/update`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });
      const result = await res.json();

      if (!res.ok) {
        this.getAllTypeOperations();
        return showMessage('', result.message, 'e');
      }
    },
    async getAllTypeOperations(light = false) {
      const res = await Req(`api/operation/typeoperation/${light}`);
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
    async getAllTypeOperationsStatic({ forWorking = 'metall' }) {
      const res = await Req(`api/operation/typeoperation/static/${forWorking}`);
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
    async fetchOneOperationById(id: number) {
      const res = await Req(`api/operation/operation/get/${id}`);

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async updateOperationTech(data: UpOperationTechDto) {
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
    async createOperation(data: UpCreateOperationDto) {
      const result = await Reqi(`api/operation/operation`, {
        method: 'post',
        body: data
      });

      if (!result) return false;
      this.addNewOperationToList(result);
    },
    async updateOperation(data: UpCreateOperationDto) {
      const result = await Reqi(`api/operation/operation/update`, {
        method: 'post',
        body: data
      });

      if (!result) return false;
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
     * parametrs.positionTo: "top" | "bottom"
     */
    movingOperation(parametrs) {
      this._operationNewList = movingPositionsInArray({
        items: this._operationNewList,
        inx: parametrs.inx,
        positionTo: parametrs.positionTo
      });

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
