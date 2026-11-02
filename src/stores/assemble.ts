import { defineStore } from 'pinia';
import type {
  IComingPaginationResponse,
  TComingPaginationRequest
} from '@/api/interface/coming-pagination.interface';

import {
  ActionEntityTypes,
  AssembleKitPaginateDtoZodType,
  assemblyWaybillType,
  CreateAssembleKitDtoType,
  GetAssembleByOperationPaginationDtoZodType,
  GetAssembleComingDtoZodType,
  GetAssemblePaginationDtoZodType,
  GetAssembleScladPaginationDtoZodType,
  GetDeepDeficitObjectDtoZodType,
  IDeepDeficitResponce,
  IPaginationReturnData,
  IzdType,
  ModelAssemble,
  ModelAssembleKit,
  ModelComment,
  precentWorksAsOperation,
  returnKolvoCreateWorking,
  sortProductionItems,
  UpdateAssembleKitDtoZodType
} from '@pksep/zod-shared';
import useAssemble from '@/api/assemble';

export const useAssembleStore = defineStore('assemble', {
  state: () => ({
    _assembles: [],
    _filterAssembl: [],
    _filterAssReadiness: [],
    _assembleCount: 0,
    _complectIds: [],
    _comingRequestRevision: 0
  }),
  getters: {
    getAssembles: state => state._assembles,
    getAssemblesCount: state => state._assembleCount,
    getComplectIds: state => state._complectIds
  },
  actions: {
    async fetchAssembleByIdLight(id: number): Promise<ModelAssemble | boolean> {
      return await useAssemble().fetchAssembleByIdLight(id);
    },

    async fethcGetDeepDeficit(
      data: GetDeepDeficitObjectDtoZodType
    ): Promise<IDeepDeficitResponce | null> {
      return await useAssemble().fetchDeepDeficit(data);
    },

    async getAssembleKitById(id: number): Promise<ModelAssembleKit | null> {
      return await useAssemble().fetchAssembleKitById(id);
    },

    /** Сохраняет строки прихода и возвращает общий признак доступности. */
    async fetchAssembleComing(
      data: TComingPaginationRequest<GetAssembleComingDtoZodType>
    ): Promise<IComingPaginationResponse<ModelAssemble> | null> {
      // Каждая первая страница заменяет выборку вместе с её порядком сортировки.
      if (data.page === 0) this._comingRequestRevision++;

      const revision = this._comingRequestRevision;
      const res = await useAssemble().fetchAssembleComing(data);
      if (!res || revision !== this._comingRequestRevision) return null;

      if (data.page === 0) this._assembles = [];

      this.allAssemblePagination(res);

      // Не заменяем серверную сортировку по сроку прежним порядком отгрузок.
      if (!data.sort?.length) {
        this._assembles = sortProductionItems<ModelAssemble>({
          itemToSort: this._assembles,
          shipmentPath: [['shipment']],
          entityPath: []
        });
      }

      // Composable использует метаданные ответа для подсветки фильтра.
      return res;
    },

    async fetchAssemblePagination(
      data: GetAssemblePaginationDtoZodType
    ): Promise<boolean | any | null> {
      const res = await useAssemble().fetchAssemblePagination(data);
      if (!res) return null;

      if (data.page === 0) {
        this.setAssemblePagination(res);
      } else {
        this.allAssemblePagination(res);
      }

      return res;
    },

    async fetchAssembleScladPagination(
      data: GetAssembleScladPaginationDtoZodType
    ): Promise<boolean | void | null> {
      const res = await useAssemble().fetchAssembleScladPagination(data);
      if (!res) return null;

      if (data.page === 0) {
        this.setAssemblePagination(res);
      } else {
        this.allAssemblePagination(res);
      }
    },

    /**
     * Получаем сборку по ID
     * @param id Идентификатор сборки.
     * @param productionTaskId Идентификатор выбранного производственного задания.
     */
    async fetchAssembleById(
      id: number,
      productionTaskId?: number | null
    ): Promise<ModelAssemble | null> {
      // Передаём контекст ПЗ в существующий API только при его наличии.
      return await useAssemble().fetchAssembleById(id, productionTaskId);
    },

    async fetchAssemblyDelete(id: number): Promise<ModelAssemble | null> {
      const res = await useAssemble().deleteAssemble(id);
      if (!res) return null;

      this.deleteAssemble(id);
      return res;
    },

    async fetchCombackAssemble(id: number): Promise<number | null> {
      const res = await useAssemble().combackAssemble(id);
      if (!res) return null;

      this.deleteAssemble(id);
      return res;
    },

    async fetchAllAssembleTypeOperationPagination(
      data: GetAssembleByOperationPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelAssemble> | null> {
      const result =
        await useAssemble().fetchAssembleTypeOperationPagination(data);
      if (result) this.allAssemblePagination(result);

      this._assembles = sortProductionItems<ModelAssemble>({
        itemToSort: this._assembles,
        shipmentPath: [['shipment']],
        entityPath: [['entity']]
      });

      return result;
    },

    async fetchAssembleWaybil(
      assembleId: number
    ): Promise<assemblyWaybillType | null> {
      return await useAssemble().fetchAssembleWaybill(assembleId);
    },

    async fetchCreateAssembleKit(
      data: CreateAssembleKitDtoType
    ): Promise<ModelAssembleKit | void | null> {
      return await useAssemble().createAssembleKit(data);
    },
    /**
     * @param {*} data : {
     *  offset: number
     *  status: string
     *  searchStr: string | null
     *  sortKitCount: string,
     *  responsibleId: number,
     *  assemblyId: number
     *  isShowDeactivate:boolean
     * }
     * @returns
     */
    async fetchGetAssembleKit(
      data: AssembleKitPaginateDtoZodType
    ): Promise<void | null> {
      const res = await useAssemble().fetchAssembleKitPagination(data);
      if (!res) return null;

      this.allAssemble(res);
    },
    async fetchСountDisactiveKits(
      type: IzdType | 'all'
    ): Promise<number | null> {
      return await useAssemble().fetchCountDisactiveKits(type);
    },

    async fetchСountActiveKitsById(
      id: number,
      type: IzdType
    ): Promise<number | null> {
      return await useAssemble().fetchCountActiveKitsById(id, type);
    },

    /**
     * получает сборку с учетом фильтрации по родителю
     */
    async fetchAssemblyByParent(data: any): Promise<any | null> {
      const res = await useAssemble().fetchAssemblyByParent(data);
      if (!res) return null;

      this.setFIlterAssembly();
      this.allAssemble(res);
      return res;
    },

    async fetchAssembleKitByAssId(
      assembly_id: number
    ): Promise<ModelAssembleKit[] | never | null> {
      return await useAssemble().fetchAssembleKitByAssId(assembly_id);
    },

    async fetchUpdateAssembleKitResponsible(data: {
      id: number;
      userId: number;
    }): Promise<void | null> {
      const res = await useAssemble().updateAssembleKitResponsible(
        data.id,
        data.userId
      );
      if (!res) return null;

      this.kitUpdateResponsible(res);
    },

    async fetchUpdateAssembleKit(
      data: UpdateAssembleKitDtoZodType
    ): Promise<boolean | null> {
      const res = await useAssemble().updateAssembleKit(data);
      if (!res) return null;

      this.kitUpdateResponsible(res);
      return true;
    },

    async fetchAsseblyByIzdId({
      id,
      typeIzd
    }: {
      id: number;
      typeIzd: IzdType;
    }): Promise<ModelAssemble | null> {
      return await useAssemble().fetchAssembleByIzdId(id, typeIzd);
    },

    async fetchAsseblyByIzdIdLight({
      id,
      typeIzd
    }: {
      id: number;
      typeIzd: IzdType;
    }): Promise<ModelAssemble | null> {
      return await useAssemble().fetchAssembleByIzdIdLight(id, typeIzd);
    },

    async fetchAssemblyKitUncomplect({
      kitId,
      uncomplectQuntity
    }: {
      kitId: number;
      uncomplectQuntity: number;
    }): Promise<boolean | null> {
      const res = await useAssemble().uncomplectAssembleKit(
        kitId,
        uncomplectQuntity
      );
      if (!res) return null;

      this.changeAssemblyKit(res);
      return true;
    },

    async fetchAssemblyKitBan(kitId: number): Promise<boolean | null> {
      return await useAssemble().banAssembleKit(kitId);
    },

    /**
     * Получаем excel таблицу Сборки в blob
     * @returns
     */
    async fetchExportExcelAssembly(): Promise<Blob | null> {
      return await useAssemble().exportExcelAssembly();
    },

    /**
     * @params izdId : number
     * @params izdType : 'cbed' | 'product'
     * @return {
     *  collected : number,
     *  submitted: number
     * }}
     */
    async countValueKitByObj({
      izdId,
      izdType
    }: {
      izdId: number;
      izdType: IzdType;
    }): Promise<{
      collected: number;
      submitted: number;
    } | null> {
      return await useAssemble().fetchCountValueKitByObj(izdId, izdType);
    },

    async getKitsByParents(entityId: number, entityType: ActionEntityTypes) {
      return await useAssemble().fetchKitsByParents(entityId, entityType);
    },

    /** Очищает строки и исключает ответы прихода от предыдущей выборки. */
    clearAssemble(): void {
      this._comingRequestRevision++;
      this._assembles = [];
      this._assembleCount = 0;
    },
    updateProcessAssemble(newAssemble: any): void {
      const assembly = this._assembles.find(
        entity => entity.id === newAssemble.id
      );
      if (!assembly) return;
      const kits = assembly?.assembly_kits?.slice(0);
      Object.assign(assembly, newAssemble);
      assembly.precentCreated = precentWorksAsOperation(newAssemble);

      assembly.assembly_kits = kits;

      if (assembly?.current) {
        const updatedOperations = newAssemble.tech_process.operations.find(
          operation => assembly.current.id === operation.id
        );

        assembly.current = {
          ...updatedOperations,
          countCreated: returnKolvoCreateWorking(updatedOperations.marks, false)
        };
      }
    },
    updateOneAssembleMark(mark) {
      this._assembles = this._assembles.map(assemble => {
        if (assemble.id === mark.assemble_id) {
          let currentOperation = {
            ...assemble.current,
            marks: assemble.current.marks.map(currentMark => {
              return currentMark.id === mark.id ? mark : currentMark;
            })
          };

          currentOperation = {
            ...currentOperation,
            countCreated: returnKolvoCreateWorking(
              currentOperation.marks,
              false
            )
          };

          return {
            ...assemble,
            current: currentOperation
          };
        } else {
          return assemble;
        }
      });
    },
    setAssemblePagination(res) {
      this._assembles = res.rows;
      this._assembleCount = res.rows.length ? res.count : 0;
      this._complectIds = res.complect || [];
    },
    allAssemblePagination(res) {
      this._assembles = this._assembles.concat(res.rows);
      this._assembleCount = res.rows.length ? res.count : 0;
    },
    allAssemble(result, sortReadiness?: string) {
      const arr = [];
      this._assembleCount = result.rows.length
        ? result.count
        : this._assembles.length;

      for (const ass of result?.rows ? result.rows : result) {
        ass.tech_process = [];
        if ((ass.cbed && ass.cbed?.techProcesses) || []) {
          ass.tech_process = ass.cbed?.techProcesses || [];
        }
        /**
         * @TODO Удалить, и перенести подсчет на бэк в collected  и collected
         */
        if (sortReadiness === 'yes' && ass.collected < 0) continue;
        if (sortReadiness === 'no' && ass.collected > 0) continue;
        if (this._assembles.some(assemble => assemble.id === ass.id)) continue;
        arr.push(ass);
      }

      this._assembles = this._assembles.concat(arr);
    },
    deleteAssemble(id) {
      this._assembles = this._assembles.filter(ass => ass.id != id);
    },

    breackFIlterAssembl() {
      if (this._filterAssembl.length) this._assembles = this._filterAssembl;
    },

    kitUpdateResponsible(updKit) {
      for (const item of this._assembles) {
        if (item.id !== updKit?.assemble_id) continue;

        item.assembly_kits = item.assembly_kits.map(kit => {
          if (kit.id === updKit.id) return updKit;
          return kit;
        });
      }
    },
    changeAssemblyKit(kit) {
      if (kit.ban)
        this._assembles = this._assembles.filter(el => el?.kit?.id !== kit.id);
      else {
        for (const item of this._assembles) {
          if (item?.kit?.id === kit.id)
            item.kit.kolvo_collected = kit.kolvo_collected;
        }
      }
    },
    addMarksForAssembly(newMarks) {
      for (const item of this._assembles) {
        if (item.id === newMarks.assemble_id) {
          item.current.countCreated += newMarks.kol;
          item.current.marks.push(newMarks);
        }
      }
    },
    updateAssembleComment(newComment: ModelComment, id: number) {
      for (const item of this._assembles) {
        if (item.id === id) {
          item.comment = newComment;
        }
      }
    }
  }
});
