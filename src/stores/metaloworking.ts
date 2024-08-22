import Req, { Reqi } from '@/utils/req';
import { comparison, toFormatString } from '@/utils/';
import {
  precentWorksAsOperation,
  sortDateShipmentsWorkings
} from '@/utils/methods';
import { returnKolvoCreate } from '@/utils/operation';
import { defineStore } from 'pinia';
import { GetByTypeOperationDto } from '@/stores/dto/metalloworking/get-by-typeoperation.dto';
import { GetMetaloworkingByOperationPaginationDto } from './dto/metalloworking/get-metallworking-operation-pagination.dto';
import { UpdateMetalloWorkingMarkDto } from './dto/metalloworking/update-metalloworking-mark.dto';
import { IGetResultWorksPagination } from './interfaces/metallworking/result-work.interface';
import { GetResultWorkDto } from './dto/metalloworking/get-result-work.dto';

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
    async fetchMetaloworking(isBan = false) {
      const res = await Req(`api/metaloworking/all/${isBan}`);
      if (!res.ok) return false;
      const result = await res.json();
      this.allMetaloworking(result);
      return result;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchCreateMetaloworking(data) {
      const res = await Req(`api/metaloworking`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchUpdateMetaloworking(data) {
      const res = await Req(`api/metaloworking`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'put',
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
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
    async fetchMetaloworkingById(id) {
      const res = await Reqi(`api/metaloworking/${id}`);
      return res;
    },
    async fetchMetaloworkingPagination(data) {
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
    async fetchMetalloworkingDelete(id) {
      const res = await Req(`api/metaloworking/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      const result = await res.json();
      this.deleteMetalloworking(id);
      return result;
    },
    async fetchCombackMetallowork(id) {
      const res = await Req(`api/metaloworking/comback/${id}`, {
        method: 'put'
      });
      if (!res.ok) return false;
      const result = await res.json();
      this.deleteMetalloworking(id);
      return result;
    },
    async fetchAllMetalloworkingOperationPagination(
      data: GetMetaloworkingByOperationPaginationDto
    ) {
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
    async fetchAllMetalloworkingTypeOperation(data: GetByTypeOperationDto) {
      const result = await Reqi(`api/metaloworking/typeoperation`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (result) this.allMetaloworkingOperation(result);
      return result;
    },

    async fetchResultWorkMetall(
      data: GetResultWorkDto
    ): Promise<IGetResultWorksPagination | null> {
      const res = await Req(`api/metaloworking/resultworks/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;
      const result = await res.json();
      this.addMetallworkingPagination(result);
      return result;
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
        console.log(err);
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
    filterMetaloworkingByShipments(detal_ids) {
      const new_arr = [];
      for (const met of this._metaloworkings) {
        for (const id of detal_ids) {
          if (!met.detal) continue;
          if (id === met.detal.id) new_arr.push(met);
        }
      }
      if (this._filterMetal.length == 0)
        this._filterMetal = this._metaloworkings;

      this._metaloworkings = sortDateShipmentsWorkings(new_arr);
    },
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
    sortMaterialStatus(val) {
      if (this._middlewareStatus.length == 0)
        this._middlewareStatus = this._metaloworkings;

      this._metaloworkings = this._middlewareStatus;
      if (val == 'Все') return null;

      if (val == 'В работе')
        this._metaloworkings = this._middlewareStatus.filter(
          m =>
            m.kolvo_shipments - returnKolvoCreate(m) != 0 &&
            !returnKolvoCreate(m)
        );

      if (val == 'Готово')
        this._metaloworkings = this._middlewareStatus.filter(
          m => m.kolvo_shipments - returnKolvoCreate(m) < 1
        );
    },
    updateProcessMetallworking(newMetall) {
      const index = this._metaloworkings.findIndex(
        obj => obj.id === newMetall.id
      );
      if (index !== -1) {
        newMetall.precentCreated = precentWorksAsOperation(newMetall);

        if (this._metaloworkings[index]?.current) {
          this._metaloworkings[index].current =
            newMetall.tech_process.operations.find(
              operation =>
                this._metaloworkings[index].current.id === operation.id
            );
        }

        this._metaloworkings[index].tech_process = newMetall.tech_process;
        this._metaloworkings[index].precentCreated = newMetall.precentCreated;
        this._metaloworkings[index].kolComplitOperation =
          newMetall.kolComplitOperation;
        this._metaloworkings[index].detal = newMetall.detal;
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
    },
    // Сортировка результат работ по дате
    filterRangeResultM(range) {
      if (!this._middlewareDate.length)
        this._middlewareDate = this._metaloworkings;

      const start = new Date(range.start).toLocaleDateString('ru-RU');
      const end = new Date(range.end).toLocaleDateString('ru-RU');
      this._metaloworkings = this._middlewareDate.filter(el => {
        if (
          comparison(start, el.mark.date_build, '<=') &&
          comparison(end, el.mark.date_build, '>=')
        )
          return el;
      });
    },
    filterResultDateBuild() {
      this._metaloworkings = this._metaloworkings.sort((a, b) => {
        return (
          new Date(toFormatString(b?.mark.date_build)).getTime() -
          new Date(toFormatString(a?.mark.date_build)).getTime()
        );
      });
    }
  }
});
