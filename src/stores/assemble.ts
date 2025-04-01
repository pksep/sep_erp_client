import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  GetAllAssembleKitDto,
  GetByTypeOperationDto
} from '@/stores/dto/assembly/get-by-typeoperation.dto';
import { GetAssembleByOperationPaginationDto } from './dto/assembly/get-assemble-operation-pagination.dto';
import { AssembleFilterTypeIzd } from '@/views/Assembly/interface/assembly';
import { GetAssembleComingDto } from './dto/assembly/assemble-coming.dto';
import { GetAssembleByRelativeDto } from './dto/assembly/get-assemble-by-parent-dto';
import {
  ActionEntityTypes,
  IDeepDeficitResponce,
  IzdType,
  moreMinusNum,
  precentWorksAsOperation,
  returnKolvoCreateWorking,
  SpetificationEntityKeys
} from '@sep-erp-server/zod-shared';
import { GetAssembleScladPaginationDto } from './dto/assembly/get-assemble-sclad-pagination.dto';
import { showMessage } from '@/utils';

export interface IFetchAssemblePagination {
  page: number;
  shipmentId?: number;
  isBan: boolean;
  cbedIds: number[];
  productIds: number[];
  searchString: string;
  type_izd: AssembleFilterTypeIzd;
  sortReadines: string;
  responsibleUserId: number;
}

export const useAssembleStore = defineStore('assemble', {
  state: () => ({
    _assembles: [],
    _filterAssembl: [],
    _filterAssReadiness: [],
    _assembleCount: 0
  }),
  getters: {
    getAssembles: state => state._assembles,
    getAssemblesCount: state => state._assembleCount
  },
  actions: {
    async fetchAssemble(isBan = false) {
      const res = await Req(`api/assemble/all/${isBan}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.allAssemble(result);
    },
    async fetchAssembleByIdLight(id: number) {
      const res = await Req(`api/assemble/light/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fethcGetDeepDeficit(data: {
      id: number;
      entityId: number;
      assembleType: IzdType;
    }): Promise<IDeepDeficitResponce> {
      const res = await Req(`api/assemble/deficit/deep`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return;

      const result = await res.json();
      return result;
    },
    async fethcActualInKit(): Promise<boolean> {
      const res = await Req(`api/assemble/actual/kit`, {
        method: 'put'
      });
      if (!res.ok) return;

      const result = await res.json();
      return result;
    },
    async getAssembleKitById(id: number) {
      const res = await Req(`api/assemble/complectkit/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchAssembleComing(data: GetAssembleComingDto) {
      const res = await Req(`api/assemble/coming/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.allAssemblePagination(result);
    },

    async fetchAssemblePagination(
      data: IFetchAssemblePagination
    ): Promise<boolean | void> {
      const res = await Req(`api/assemble/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.allAssemble(result, data.sortReadines);
    },

    async fetchAssembleScladPagination(
      data: GetAssembleScladPaginationDto
    ): Promise<boolean | void> {
      const res = await Req(`api/assemble/sclad/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.allAssemble(result);
    },
    async fetchAssemblePlan(data) {
      const res = await Req(`api/assemble/asstoplan`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.allAssemble(result);
    },

    /**
     * Получаем сборку по ID
     * @param {*} id
     * @returns
     */
    async fetchAssembleById(id) {
      const result = await Reqi(`api/assemble/${id}`);
      return result;
    },
    async fetchAssemblyDelete(id) {
      const res = await Req(`api/assemble/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.deleteAssemble(id);
      return result;
    },
    async fetchCombackAssemble(id) {
      const res = await Req(`api/assemble/comback/${id}`, {
        method: 'put'
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.deleteAssemble(id);
      return result;
    },
    async fetchAllAssembleTypeOperation(data: GetByTypeOperationDto) {
      const result = await Reqi(`api/assemble/typeoperation`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (result) this.allAssembleOperation(result);
      return result;
    },
    async fetchAllAssembleTypeOperationPagination(
      data: GetAssembleByOperationPaginationDto
    ) {
      const result = await Reqi(`api/assemble/pagination/operation`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (result) this.allAssemblePagination(result);
      return result;
    },
    async fetchAssembleWaybil(assembleId) {
      const result = await Reqi(`api/assemble/waybill/${assembleId}`);
      if (!result) return null;
      return result;
    },
    async fetchCreateAssembleKit(data) {
      const res = await Req(`api/assemble/complectkit/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });
      const result = await res.json();

      if (!res.ok && !result?.id) return showMessage('', result.message, 'e');
      return result;
    },
    /**
     * @param {*} data : {
     *  offset: number
     *  status: string
     *  date_rande: { start: date, end: date }
     *  search_str: string | null
     *  sort_kit_count: string,
     *  responsible_user: number,
     *  assembly_id: number
     * isShowDeactivate:boolean
     * }
     * @returns
     */
    async fetchGetAssembleKit(data: GetAllAssembleKitDto) {
      const res = await Req(`api/assemble/complectkit/getall/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;
      const result = await res.json();

      this.allAssemble(result);
    },
    async fetchСountDisactiveKits(type: IzdType | 'all'): Promise<number> {
      const res = await Req(`api/assemble/complectkit/disactive/count/${type}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async fetchСountActiveKitsById(id: number, type: IzdType): Promise<number> {
      const res = await Req(
        `api/assemble/complectkit/active/count/${id}/${type}`
      );
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },

    async fetchFindRelativeInKitBychild(
      id: number,
      type: SpetificationEntityKeys
    ): Promise<{ id: number; type: IzdType }[]> {
      const res = await Req(`api/assemble/relative/kit/child/${id}/${type}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    /**
     *
     * @param {*} data : {
     *  status: string
     *  date_rande: { start: date, end: date }
     *  search_str: string | null
     *  sort_kit_count: string
     *  responsible_user: number
     * }
     * @returns
     */

    /**
     * @todo удалить. нигде не используется
     * @date 17.05.2024
     */
    async countAssembleKit(
      data = {
        status: 'Собрано',
        date_range: {
          start: new Date(),
          end: new Date()
        },
        search_str: null,
        responsible_user: 0
      }
    ) {
      const res = await Req(`api/assemble/count_kit/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    /**
     * получает сборку с учетом фильтрации по родителю
     */
    async fetchAssemblyByParent(data: GetAssembleByRelativeDto) {
      const res = await Req(`api/assemble/relative`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setFIlterAssembly();
      this.allAssemble(result);
      return result;
    },
    async fetchAssembleKitByAssId(assembly_id) {
      const result = await Reqi(
        `api/assemble/complectkit/getbyassembly/${assembly_id}`
      );
      return result;
    },
    async fetchUpdateAssembleKitResponsible(data) {
      const res = await Req(
        `api/assemble/complectkit/update_responsible/${data.id}/${data.user_id}`
      );
      if (!res.ok) return false;
      const result = await res.json();
      this.kitUpdateResponsible(result);
    },
    async fetchUpdateAssembleKit(data) {
      const res = await Req(`api/assemble/complectkit/update`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;
      const result = await res.json();

      this.kitUpdateResponsible(result);
      return true;
    },
    async fetchAsseblyByIzdId({ id, type_izd }) {
      return await Reqi(`api/assemble/byizd/${id}/${type_izd}`);
    },
    async fetchAssemblyKitUncomplect({ kit_id, uncomplect_quntity }) {
      const res = await Req(
        `api/assemble/uncomplect/${kit_id}/${uncomplect_quntity}`,
        {
          method: 'delete'
        }
      );
      if (!res) return false;
      const result = await res.json();

      this.changeAssemblyKit(result);
      return true;
    },
    async fetchAssemblyKitBan(kit_id: number): Promise<boolean> {
      const res = await Req(`api/assemble/complect/ban/${kit_id}`, {
        method: 'delete'
      });

      return Boolean(res?.ok);
    },

    /**
     * Получаем excel таблицу Сборки в blob
     * @returns
     */
    async fetchExportExcelAssembly() {
      const res = await Req(`api/assemble/upload_to_excel`);
      if (!res.ok) return false;
      const blob = await res.blob();

      return blob;
    },
    /**
     * @params izd_id : number
     * @params izd_type : 'cbed' | 'product'
     * @return {
     *  collected : number,
     *  submitted: number
     * }}
     */
    async countValueKitByObj({ izd_id, izd_type }) {
      const result = await Reqi(
        `api/assemble/count_value_by_obj/${izd_id}/${izd_type}`
      );

      return result;
    },
    async getKitsByParents(entityId: number, entityType: ActionEntityTypes) {
      const result = await Reqi(
        `api/assemble/kits-by-parents/${entityId}/${entityType}`
      );

      return result;
    },
    clearAssemble() {
      this._assembles = [];
      this._assembleCount = 0;
    },
    updateProcessAssemble(newAssemble: any): void {
      const assembly = this._assembles.find(obj => obj.id === newAssemble.id);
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
          createCount: returnKolvoCreateWorking(updatedOperations.marks, false)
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
            createCount: returnKolvoCreateWorking(currentOperation.marks, false)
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
    allAssemblePagination(res) {
      this._assembleCount = res.rows.length ? res.count : 0;
      this._assembles = this._assembles.concat(res.rows);
    },
    allAssemble(result, sortReadiness?: string) {
      const arr = [];
      this._assembleCount = result?.count || 0;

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
        arr.push(ass);
      }

      this._assembles = this._assembles.concat(arr);
    },
    deleteAssemble(id) {
      this._assembles = this._assembles.filter(ass => ass.id != id);
    },
    allAssembleOperation(result) {
      this._assembles = [];
      const arr = [];

      for (const r of result) {
        r.work.tech_process = [];
        if (r.work.cbed && r.work.cbed?.techProcesses)
          r.work.tech_process = r.work.cbed.techProcesses;

        const { description, id, ...operation } = r.operation;
        arr.push({ ...operation, ...r.work, description, operation_id: id });
      }

      this._assembles = arr;
    },

    breackFIlterAssembl() {
      if (this._filterAssembl.length) this._assembles = this._filterAssembl;
    },
    setFIlterAssembly() {
      this._filterAssembl = this._assembles;
      this.clearAssemble();
    },
    sortAssemply(str) {
      if (!this._filterAssembl.length) this._filterAssembl = this._assembles;
      if (!str) return (this._assembles = this._filterAssembl);

      this._assembles = this._filterAssembl.filter(
        ass =>
          ass?.cbed?.name.toLowerCase()?.indexOf(str.toLowerCase(), 0) != -1 ||
          ass?.cbed?.designation.toLowerCase()?.indexOf(str.toLowerCase(), 0) !=
            -1
      );
    },
    sortAssemblyType(type) {
      if (!this._filterAssembl.length) this._filterAssembl = this._assembles;
      if (type === 'all') return (this._assembles = this._filterAssembl);

      this._assembles = this._filterAssembl.filter(
        ass => ass.type_izd === type
      );
    },
    sortAssemblyReadiness(val) {
      if (!this._filterAssReadiness.length)
        this._filterAssReadiness = this._assembles;
      if (val === 'any') return (this._assembles = this._filterAssReadiness);

      this._assembles = this._filterAssReadiness.filter(ass => {
        const actualCollected = moreMinusNum(ass?.collected - ass.kolvo_create);
        if (val === 'yes' && actualCollected) return ass;
        if (val === 'no' && !actualCollected) return ass;
      });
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
          item.current.createCount += newMarks.kol;
          item.current.marks.push(newMarks);
        }
      }
    }
  }
});
