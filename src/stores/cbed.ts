import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { GetIncludeCbedDto } from '@/stores/dto/cbed.dto';
import {
  CbedPaginationDtoZodType,
  CbedRecursiveChildrenDtoZodType,
  GetArchiveDtoZodType,
  GetDeficitDtoZodType,
  GetOneCbedDtoZodType,
  GetRemainsCbedDtoZodType,
  IPaginationReturnData,
  ModelCbed,
  ModelDocuments,
  RecursiveGraphParentType,
  UpCreateCbedDtoZodType
} from '@sep-erp-server/zod-shared';
import { debounce } from 'lodash';

const defaultState = {
  _cbed: [],
  _cbedCount: 0,
  _middleware_state: [],
  _filterCbed: [],
  _deficits: [],
  _deficitsCount: 0,
  _select_cbed: null,

  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};
let debouncedFetch = null;

export const useCbedStore = defineStore('cbed', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    allCbed: state => state._cbed,
    totalCbedCount: state => state._cbedCount,
    getOneSelectCbEd: state => state._select_cbed,
    getDeficitPaginate: state => state._deficits,
    getDeficitsCount: state => state._deficitsCount
  },
  actions: {
    async openDraftsCbed(_id: number) {
      const drafts = await Reqi(`api/cbed/drafts/${_id}`);
      return drafts;
    },
    async createNewCbEd(
      data: UpCreateCbedDtoZodType
    ): Promise<ModelCbed | void> {
      const res = await Req(`api/cbed`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      return result;
    },
    async _getAllCbedPagination(
      data: CbedPaginationDtoZodType,
      deleteOlds = false
    ) {
      const res = await Req(`api/cbed/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      if (deleteOlds || data.page === 0) {
        this.setCbedPagination(result);
      } else {
        this.addAllCbedPagination(result);
      }

      return result;
    },
    getAllCbedPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllCbedPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },

    async getCbedRemains(
      data: GetRemainsCbedDtoZodType
    ): Promise<IPaginationReturnData<ModelCbed>> {
      const res = await Req(`api/cbed/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          page: data.page,
          searchString: data.searchString,
          listCbedIds: JSON.stringify(data.listCbedIds)
        })
      });
      if (!res.ok) return null;
      const result = await res.json();
      if (data.page === 0) {
        this.setCbedPagination(result);
      } else {
        this.addAllCbedPagination(result);
      }
      return result;
    },
    async checkDesignationUniq(designation: string): Promise<boolean | number> {
      const res = await Req(`api/cbed/designation/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ designation: designation.trim() })
      });
      if (!res.ok) return true;

      const result = await res.json();
      return result;
    },

    async getAllCbedArchive(data: GetArchiveDtoZodType): Promise<ModelCbed[]> {
      const res = await Req(`api/cbed/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.addAllCbed(result);
      return result;
    },

    /**
     * using
     * @param {*} data
     * @example {fields: 'documents', id}
     * @returns { documents: [], id }
     */
    async fetchIncludesCbed(
      data: GetIncludeCbedDto
    ): Promise<ModelCbed | null> {
      const res = await Req(`api/cbed/getinclude/${data.id} `, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          includes: data?.includes || []
        })
      });
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },

    /**
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchGetShipmentsAndOrders(id: number): Promise<ModelCbed | null> {
      const res = await Req(`api/cbed/shipments/${id}`);
      if (!res.ok) return null;

      const result = res.json();
      return result;
    },

    async getOneCbEdBelongs(id: number): Promise<ModelCbed> {
      const res = await Req(`api/cbed/belongs/${id}/`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async attachFileToCbed(data: {
      cbed_id: number;
      file_id: number;
    }): Promise<ModelDocuments> {
      const res = await Req(`api/cbed/files/${data.cbed_id}/${data.file_id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async updateCbed(data: UpCreateCbedDtoZodType): Promise<ModelCbed | void> {
      const res = await Req(`api/cbed/update`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      this.updateCbedMutation(result);
      return result;
    },
    async deleteCbedById(id: number): Promise<void> {
      const res = await Req(`api/cbed/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер файл не дошел, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      this.deleteCbedByIdMutation(id);
      showMessage('', 'Файл успешно перенесён в архив', 's');
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneCbedTechProcess(id: number): Promise<ModelCbed> {
      const res = await Req(`api/cbed/tech_by_id_cbed/${id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async getOneCbEdById(data: GetOneCbedDtoZodType): Promise<ModelCbed> {
      const result = await Reqi(`api/cbed/one`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data?.modelsInclude || [])
        })
      });
      this.setOneCbed(result);
      return result;
    },
    async getCbEdOperations(): Promise<ModelCbed[]> {
      const res = await Req(`api/cbed/operation`);
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    async getOneCbEdSpetification(data: {
      id: number;
      is_full: boolean;
    }): Promise<ModelCbed> {
      const res = await Req(
        `api/cbed/one/spetification/${data.id}/${data.is_full}`
      );
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    /**
    *
    * @param {*} data : {
    cbed_id: number;
    is_appended_materials?: boolean;

    attributes?: string[];
    attributes_detals?: string[];
    attributes_materials?: string[];

    includes?: any[];
    includes_detals?: any[];
    includes_materials?: any[];
    }
    * @returns
    */
    async getAllChildrensListCbed(
      data: CbedRecursiveChildrenDtoZodType
    ): Promise<RecursiveGraphParentType> {
      const res = await Reqi(`api/cbed/graph-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },

    /**
    *
    * @param {*} data : {
    cbed_id: number;
    is_appended_materials?: boolean;

    attributes?: string[];
    attributes_detals?: string[];
    attributes_materials?: string[];

    includes?: any[];
    includes_detals?: any[];
    includes_materials?: any[];
    }
    * @returns
    */
    async getAllChildrensListCbedGraph(data) {
      const res = await Reqi(`api/cbed/graph-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     * Получаем все дефицитные позиции для Сборок
     * @returns
     */
    async fetchDeficit(data: GetDeficitDtoZodType): Promise<ModelCbed[]> {
      try {
        const result = await Req(`api/cbed/deficits`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });

        if (!result.ok) return null;

        const res = await result.json();

        this.addDeficit(res);

        return res;
      } catch (error) {
        // Intentionally ignoring the error
      }
    },
    async fetchPaginateDeficit(data) {
      const result = await Reqi(`api/cbed/deficits/pagination`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (data.page === 0) {
        this.setDeficitPagination(result);
      } else {
        this.addDeficitPagination(result);
      }
      return result;
    },
    reverseMidlevareCbed() {
      if (!this._middleware_state.length) return false;
      this._cbed = this._middleware_state;
      this._middleware_state = [];
    },
    clearCbed() {
      this._cbed = [];
    },
    cbedToShipmentsSort(cbed) {
      if (this._middleware_state.length == 0) {
        this._middleware_state = this._cbed;
        this._cbed = [];
      }

      for (const id of cbed) {
        let check = true;
        for (const cb_two of this._cbed) {
          if (cb_two.id == id) check = false;
        }
        if (check) {
          for (const item of this._middleware_state) {
            if (item.id == id) this._cbed.push(item);
          }
        } else check = false;
      }
    },
    addAllCbed(cbed) {
      this._cbed = cbed;
    },
    clearAllCbed() {
      this._cbedCount = 0;
      this._cbed = [];
    },
    clearAllDeficits() {
      this._deficitsCount = 0;
      this._deficits = [];
    },
    addDeficitPagination(cbed: IPaginationReturnData<any>) {
      this._deficits = this._deficits.concat(cbed.rows);
      this._deficitsCount = cbed.rows.length ? cbed.count : 0;
    },
    setDeficitPagination(res: IPaginationReturnData<any>) {
      this._deficits = res.rows;
      this._deficitsCount = res.count;
    },
    addAllCbedPagination(cbed: IPaginationReturnData<ModelCbed>) {
      this._cbed = this._cbed.concat(cbed.rows);
      this._cbedCount = cbed.count;
    },
    setCbedPagination(res: IPaginationReturnData<ModelCbed>) {
      this._cbed = res.rows;
      this._cbedCount = res.count;
    },
    updateCbedMutation(cbed) {
      this._cbed = this._cbed.map(el => {
        return cbed.id === el.id ? cbed : el;
      });
    },
    setOneCbed(cbed) {
      this._select_cbed = cbed;
    },
    deleteCbedByIdMutation(id) {
      this._cbed = this._cbed.filter(cb => cb.id != id);
    },
    searchCbed(str) {
      if (!this._filterCbed.length) this._filterCbed = this._cbed;

      this._cbed = this._filterCbed;

      this._cbed = this._cbed.filter(
        prod =>
          prod.designation.slice(0, str.length).toLowerCase() ==
            str.toLowerCase() ||
          prod.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    },
    getAllCbEdByProduct(product) {
      if (!this._middleware_state.length) {
        this._middleware_state = this._cbed;
      }

      this._cbed = this._middleware_state;

      const newCB = [];
      for (const cb of this._cbed) {
        for (const prod of product.cbeds) {
          let pars = null;
          try {
            if (product.listCbed) pars = product.listCbed;
          } catch (e) {
            // Intentionally ignoring the error
          }
          if (prod.id == cb.id) {
            const cbed_new = cb;
            if (pars) {
              for (const uu of pars) {
                if (uu.id == cb.id) {
                  cbed_new['kolvo_for_product'] = uu.quantity;
                }
              }
            }
            newCB.push(cbed_new);
          }
        }
      }
      this._cbed = newCB;
    },
    clearFilterCbedByProduct() {
      this._cbed = this._middleware_state.map(e => {
        if (e.kolvo_for_product) e.kolvo_for_product = 0;
        return e;
      });
    },
    setCbedById(id: number, entity): void {
      const item = this._cbed.find(item => item.id === id);

      if (item) {
        Object.assign(item, entity);
      }
    },
    changeStatusDeficitCbed(status) {
      if (this._middleware_state.length < 1) {
        this._middleware_state = this._cbed;
      }

      this._cbed = this._middleware_state;
      if (status == 'Все') return false;

      this._cbed = this._cbed.filter(el => {
        if (status == 'Заказано' && isShipments(el)) return el;
        else if (status == 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.quantity + izd.production_ordered - izd.deficit_by_sclad >=
          izd.min_remaining
        );
      }
    },
    changeDeficitCbed(props) {
      if (this._middleware_state.length < 1) {
        this._middleware_state = this._cbed;
      }

      this._cbed = this._middleware_state;
      if (props.status == 'Все') return false;

      this._cbed = this._cbed.filter(el => {
        if (props.status == 'Общий' && el.deficit < 0) return el;
        if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0) {
          return el;
        }
      });

      this._cbed = this._cbed.sort((a, b) => a - b);
    },
    resetInKitsCbed() {
      this._cbed = this._cbed.map(el => {
        el.in_kit = 0;
        return el;
      });
    },
    addDeficit(result) {
      this.addAllCbed(result);
      return result;
    },
    /**
     * Очищаем польностью стор
     */
    resetState() {
      Object.assign(this, defaultState);
    }
  }
});
