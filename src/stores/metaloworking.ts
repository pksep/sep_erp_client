import useMetalloworkingApi from '@/api/metalloworking';
import type {
  IComingPaginationResponse,
  TComingPaginationRequest
} from '@/api/interface/coming-pagination.interface';
import { defineStore } from 'pinia';
import { UpdateMetalloWorkingMarkDto } from './dto/metalloworking/update-metalloworking-mark.dto';
import {
  returnKolvoCreateWorking,
  precentWorksAsOperation,
  GetMetaloworkingPaginationDtoZodType,
  GetMetaloworkingComingDtoZodType,
  GetMetaloworkingByOperationPaginationDtoZodType,
  ModelMetaloworking,
  IPaginationReturnData,
  sortProductionItems,
  ModelMetaloworkingByOperation
} from '@pksep/zod-shared';

export const useMetalworkingStore = defineStore('metalworking', {
  state: () => ({
    _metaloworkings: [],
    _filterMetal: [],
    _middleware: [],
    _middlewareStatus: [],
    _middlewareZag: [],
    _middlewareDate: [],
    _metaloworkingsCount: 0,
    _comingRequestRevision: 0
  }),
  getters: {
    getMetaloworkings: state => state._metaloworkings,
    getMetaloworkingsCount: state => state._metaloworkingsCount
  },
  actions: {
    async fetchMetalloworkShapeBid(data: any): Promise<any> {
      const res = await useMetalloworkingApi().shapeBid(data);
      return res;
    },

    async fetchMetalloworkingByDetalIdLight(
      detalId: number
    ): Promise<ModelMetaloworking | null> {
      const res =
        await useMetalloworkingApi().fetchMetalloworkingByDetalIdLight(detalId);

      return res;
    },

    /**
     * Получает металлообработку с данными выбранного ПЗ при его наличии.
     * @param id Идентификатор металлообработки.
     * @param productionTaskId Идентификатор выбранного производственного задания.
     */
    async fetchMetaloworkingById(
      id: number,
      productionTaskId?: number | null
    ): Promise<ModelMetaloworking | null> {
      // Сохраняем единую точку загрузки для обычного и контекстного открытия.
      return await useMetalloworkingApi().fetchById(id, productionTaskId);
    },

    async fetchMetaloworkingByIdLight(
      id: number
    ): Promise<ModelMetaloworking | null> {
      const res = await useMetalloworkingApi().fetchByIdLight(id);

      return res;
    },

    async fetchMetaloworkingPagination(
      data: GetMetaloworkingPaginationDtoZodType
    ): Promise<void | any> {
      const res = await useMetalloworkingApi().fetchPagination(data);
      if (res) this.addMetallworkingPagination(res);
      return res;
    },

    async fetchMetalloworkingDelete(
      id: number
    ): Promise<ModelMetaloworking | null> {
      const res = await useMetalloworkingApi().deleteMetalloworking(id);
      if (!res) return null;

      this.deleteMetalloworking(id);
      return res;
    },

    async fetchCombackMetallowork(id: number): Promise<number | null> {
      const res = await useMetalloworkingApi().combackMetallowork(id);
      if (!res) return null;

      this.deleteMetalloworking(id);
      return res;
    },

    async fetchAllMetalloworkingOperationPagination(
      data: GetMetaloworkingByOperationPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelMetaloworkingByOperation> | null> {
      const result =
        await useMetalloworkingApi().fetchOperationPagination(data);
      if (result) this.addMetallworkingPagination(result);

      this._metaloworkings = sortProductionItems<ModelMetaloworkingByOperation>(
        {
          itemToSort: this._metaloworkings,
          shipmentPath: [['shipment']],
          entityPath: [['entity']]
        }
      );

      return result;
    },

    /** Сохраняет строки прихода и возвращает общий признак доступности. */
    async fetchMetaloworkingComing(
      data: TComingPaginationRequest<GetMetaloworkingComingDtoZodType>
    ): Promise<IComingPaginationResponse<ModelMetaloworking> | null> {
      // Первая страница начинает новую выборку и отменяет применение старых ответов.
      if (data.page === 0) this._comingRequestRevision++;

      const revision = this._comingRequestRevision;
      const res = await useMetalloworkingApi().fetchComingPagination(data);
      if (!res || revision !== this._comingRequestRevision) return null;

      if (data.page === 0) this._metaloworkings = [];

      this.addMetallworkingPagination(res);

      // Активная сортировка уже выполнена сервером до пагинации.
      if (!data.sort?.length) {
        this._metaloworkings = sortProductionItems<ModelMetaloworking>({
          itemToSort: this._metaloworkings,
          shipmentPath: [['shipment']],
          entityPath: [['detal']]
        });
      }

      return res;
    },

    /** Очищает строки и запрещает запоздавшим ответам прихода вернуть старую выборку. */
    clearMetallworking(): void {
      this._comingRequestRevision++;
      this._metaloworkings = [];
      this._metaloworkingsCount = 0;
    },
    /** Сбрасывает таблицу и связанные фильтры, включая ожидающие ответы прихода. */
    clearAllMetallworkingData(): void {
      this._comingRequestRevision++;
      this._metaloworkings = [];
      this._filterMetal = [];
      this._middleware = [];
      this._middlewareStatus = [];
      this._middlewareZag = [];
      this._middlewareDate = [];
    },
    deleteMetalloworking(id) {
      this._metaloworkings = this._metaloworkings.filter(
        metal => metal.id != id
      );
    },

    updateMetalloWorkingMark(data: UpdateMetalloWorkingMarkDto) {
      this._metaloworkings = this._metaloworkings.map(currentMo => {
        if (currentMo.id === data.mark.metaloworking_id) {
          if (currentMo?.current) {
            currentMo.current.marks.push(data.mark);
            currentMo.current.countCreated += data.mark.kol;
          }
          return currentMo;
        } else {
          return currentMo;
        }
      });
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
          countCreated: returnKolvoCreateWorking(updatedOperation.marks)
        };
      }
    }
  }
});
