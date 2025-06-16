import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { UpdateMetalloWorkingMarkDto } from './dto/metalloworking/update-metalloworking-mark.dto';
import {
  returnKolvoCreateWorking,
  precentWorksAsOperation,
  GetMetaloworkingPaginationDtoZodType,
  GetMetaloworkingComingDtoZodType,
  GetMetaloworkingByOperationPaginationDtoZodType,
  ModelMetaloworking,
  IPaginationReturnData
} from '@sep-erp-server/zod-shared';

export const useMetalworkingStore = defineStore('metalworking', {
  state: () => ({
    _metaloworkings: [],
    _filterMetal: [],
    _middleware: [],
    _middlewareStatus: [],
    _middlewareZag: [],
    _middlewareDate: [],
    _metaloworkingsCount: 0
  }),
  getters: {
    getMetaloworkings: state => state._metaloworkings,
    getMetaloworkingsCount: state => state._metaloworkingsCount
  },
  actions: {
    async fetchMetalloworkShapeBid(data) {
      const res = await Req(`api/metaloworking/shapebid`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      const result = await res.json();

      return result;
    },
    /**
     * Получаем полную Задачу склада МО по ID
     * @param {*} _
     * @param {*} id
     * @returns
     */
    async fetchMetaloworkingById(id: number): Promise<ModelMetaloworking> {
      const res = await Reqi(`api/metaloworking/${id}`);
      return res;
    },
    /**
     * Получаем полную Задачу склада МО по ID
     * @param {*} _
     * @param {*} id
     * @returns
     */
    async fetchMetaloworkingByIdLight(id: number): Promise<ModelMetaloworking> {
      const res = await Req(`api/metaloworking/light/${id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async fetchMetaloworkingPagination(
      data: GetMetaloworkingPaginationDtoZodType
    ): Promise<void> {
      const res = await Reqi(`api/metaloworking/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      this.addMetallworkingPagination(res);
    },
    async fetchMetalloworkingDelete(id: number): Promise<ModelMetaloworking> {
      const res = await Req(`api/metaloworking/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return null;
      const result = await res.json();
      this.deleteMetalloworking(id);
      return result;
    },
    async fetchCombackMetallowork(id: number): Promise<number> {
      const res = await Req(`api/metaloworking/comback/${id}`, {
        method: 'put'
      });
      if (!res.ok) return null;
      const result = await res.json();
      this.deleteMetalloworking(id);
      return result;
    },
    async fetchAllMetalloworkingOperationPagination(
      data: GetMetaloworkingByOperationPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelMetaloworking>> {
      const result = await Reqi(`api/metaloworking/pagination/operations`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (result) this.addMetallworkingPagination(result);
      return result;
    },

    async fetchMetaloworkingComing(
      data: GetMetaloworkingComingDtoZodType
    ): Promise<void> {
      const res = await Req(`api/metaloworking/coming/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.addMetallworkingPagination(result);
    },

    /**
     * Получаем excel таблицу Металлообработку в blob
     * @returns
     */
    async fetchExportExcelMetalloworking() {
      const res = await Req(`api/metaloworking/upload_to_excel`);
      if (!res.ok) return false;
      const blob = await res.blob();

      return blob;
    },
    clearMetallworking() {
      this._metaloworkings = [];
      this._metaloworkingsCount = 0;
    },
    clearAllMetallworkingData() {
      this._metaloworkings = [];
      this._filterMetal = [];
      this._middleware = [];
      this._middlewareStatus = [];
      this._middlewareZag = [];
      this._middlewareDate = [];
    },
    allMetaloworking(result) {
      this._metaloworkings = [];
      this._filterMetal = [];
      this._middleware = [];
      this._middlewareStatus = [];
      this._middlewareZag = [];
      this._middlewareDate = [];

      const arr = [];

      for (const met of result) {
        if (met.number_order.split('_').length > 1)
          met.number_order = met.number_order.split('_')[0];
        met.tech_process = [];
        if (met.detal && met.detal.techProcesses)
          met.tech_process = met.detal.techProcesses;

        arr.push(met);
      }

      this._metaloworkings = arr;
    },
    sortMetalloworkignByPrecent() {
      this._metaloworkings = this._metaloworkings.sort(
        (a, b) => Number(b.precentCreated) - Number(a.precentCreated)
      );
    },
    deleteMetalloworking(id) {
      this._metaloworkings = this._metaloworkings.filter(
        metal => metal.id != id
      );
    },

    allMetaloworkingOperation(result) {
      this._metaloworkings = [];
      const arr = [];
      try {
        for (const r of result) {
          if (r.work.number_order.split('_').length > 1)
            r.work.number_order = r.work.number_order.split('_')[0];

          r.work.tech_process = [];
          if (r.work.detal && r.work.detal.techProcesses)
            r.work.tech_process = r.work.detal.techProcesses;

          const { description, id, ...operation } = r.operation;
          arr.push({
            ...operation,
            ...r.work,
            description,
            operation_id: id,
            mark: r.mark
          });
        }
      } catch (err) {
        console.error(err);
      }

      this._metaloworkings = arr;
    },
    updateMetalloWorkingMark(data: UpdateMetalloWorkingMarkDto) {
      this._metaloworkings = this._metaloworkings.map(currentMo => {
        if (currentMo.id === data.mark.metaloworking_id) {
          if (currentMo?.current) {
            currentMo.current.marks.push(data.mark);
            currentMo.current.createCount += data.mark.kol;
          }
          return currentMo;
        } else {
          return currentMo;
        }
      });
    },
    /**
     * Фильтрация по массиву id деталей
     * @param {*} state
     * @param {*} detal_ids
     */

    breackFIlterMetal() {
      if (this._filterMetal.length) {
        this._metaloworkings = this._filterMetal;
        this._filterMetal = [];
      }
    },
    addMetallworkingPagination(result) {
      this._metaloworkings = this._metaloworkings.concat(result.rows);
      this._metaloworkingsCount = result.rows.length ? result.count : 0;
    },
    updateProcessMetallworking(newMetall: any): void {
      const metalloworking = this._metaloworkings.find(
        entity => entity.id === newMetall.id
      );
      if (!metalloworking) return;

      Object.assign(metalloworking, newMetall);
      metalloworking.precentCreated = precentWorksAsOperation(newMetall);

      if (metalloworking?.current) {
        const updatedOperation = newMetall.tech_process.operations.find(
          operation => metalloworking.current.id === operation.id
        );

        metalloworking.current = {
          ...updatedOperation,
          createCount: returnKolvoCreateWorking(updatedOperation.marks)
        };
      }
    },
    sortMetallZag(str) {
      if (!this._middlewareZag.length)
        this._middlewareZag = this._metaloworkings;
      if (!str) this._metaloworkings = this._middlewareZag;

      this._metaloworkings = this._middlewareZag.filter(
        metal =>
          (metal?.detal?.mat_za_obj &&
            metal?.detal?.mat_za_obj?.name
              .toLowerCase()
              ?.indexOf(str.toLowerCase(), 0) != -1) ||
          metal?.detal?.name.toLowerCase()?.indexOf(str.toLowerCase(), 0) !=
            -1 ||
          metal?.detal?.designation
            .toLowerCase()
            ?.indexOf(str.toLowerCase(), 0) != -1
      );
    }
  }
});
