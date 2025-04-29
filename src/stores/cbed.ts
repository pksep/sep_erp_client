import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { GetAllCbedData } from '@/stores/interfaces/cbed/interfaces';
import { showMessage } from '@/utils';
import {
    GetIncludeCbedDto,
    GetOneCbedDto,
    GetRemainsCbedDto
} from '@/stores/dto/cbed.dto';
import {
    IGetArchiveEntities,
    IPaginationReturnData,
    IzdType
} from '@sep-erp-server/zod-shared';
import { myQuantityForDeficit } from '@/utils/deficits';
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
        async openDraftsCbed(_id) {
            const drafts = await Reqi(`api/cbed/drafts/${_id}`);
            return drafts;
        },
        async createNewCbEd(data) {
            const res = await Req(`api/cbed`, {
                method: 'post',
                body: data
            });

            const result = await res.json();

            if (!res.ok) return showMessage('', result.message, 'e');

            return result;
        },
        async _getAllCbedPagination(data, deleteOlds = false) {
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

        async getCbedRemains(data: GetRemainsCbedDto) {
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
            if (!res.ok) return false;
            const result = await res.json();
            this.addAllCbedPagination(result);
            return result;
        },
        async checkDesignationUniq(designation: string) {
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
        async getAllCbed(data: GetAllCbedData) {
            const light = data.light || false;
            const relativeId = data?.relativeId || 0;
            const attributes = data?.attributes || '[]';

            const res = await Req(
                `api/cbed/all/${light}/${attributes}/${relativeId}`
            );
            if (!res.ok) return false;

            const result = await res.json();
            this.addAllCbed(result);
            return result;
        },
        async getAllCbedArchive(data: IGetArchiveEntities) {
            const res = await Req(`api/cbed/archive/`, {
                method: 'post',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (!res.ok) return false;

            const result = await res.json();
            this.addAllCbed(result);
            return result;
        },
        async getAllCbedDesignation() {
            const res = await Req(`api/cbed/designation`);
            if (!res.ok) return false;

            return await res.json();
        },

        async fetchCbedAva(id) {
            const res = await Req(`api/cbed/ava/${id}`);
            if (!res.ok) return false;
            const result = await res.json();
            return result;
        },
        /**
         * using
         * @param {*} data
         * @example {fields: 'documents', id}
         * @returns { documents: [], id }
         */
        async fetchIncludesCbed(data: GetIncludeCbedDto) {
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
            if (!res.ok) return false;

            const result = await res.json();
            return result;
        },

        /**
         *
         * @param {*} data
         * @example {includes: ['documents'], id}
         * @returns
         */
        async fetchGetShipmentsAndOrders(id: number) {
            const res = await Req(`api/cbed/shipments/${id}`);
            if (!res.ok) return false;

            const result = res.json();
            return result;
        },

        async getOneCbEdBelongs(id) {
            const res = await Req(`api/cbed/belongs/${id}/`);
            if (!res.ok) return false;
            const result = await res.json();
            return result;
        },
        async attachFileToCbed(data) {
            const res = await Req(`api/cbed/files/${data.cbed_id}/${data.file_id}`);
            if (!res.ok) return false;
            const result = await res.json();
            return result;
        },

        async updateCbed(data) {
            const res = await Req(`api/cbed/update`, {
                method: 'post',
                body: data
            });

            const result = await res.json();

            if (!res.ok) return showMessage('', result.message, 'e');

            this.updateCbedMutation(result);
            return result;
        },
        async deleteCbedById(id) {
            const res = await Req(`api/cbed/${id}`, {
                method: 'delete'
            });
            if (!res.ok) {
                showMessage(
                    'Ошибка',
                    'К сожалению, на сервер файл не дошел, мы работаем над исправлением',
                    'e'
                );
                return false;
            }
            this.deleteCbedByIdMutation(id);
            showMessage('', 'Файл успешно перенесён в архив', 's');
        },
        /**
         *  Получаем тех процесс и отсортированные операции
         * @param {*} id
         * @returns { id: Number, techProcesses: { ..., operations: []} }
         */
        async getOneCbedTechProcess(id) {
            const res = await Req(`api/cbed/tech_by_id_cbed/${id}`);
            if (!res.ok) return false;
            const result = await res.json();
            return result;
        },
        async getOneCbEdById(data: GetOneCbedDto) {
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
        async getCbEdOperations() {
            const res = await Req(`api/cbed/operation`);
            if (!res.ok) return false;

            const result = await res.json();
            return result;
        },
        async getOneCbEdSpetification(data) {
            const res = await Req(
                `api/cbed/one/spetification/${data.id}/${data.is_full}`
            );
            if (!res.ok) return false;

            const result = await res.json();
            return result;
        },
        /**
         *  @todo нигде не используется
         * @date 17.05.2024
         */
        async fetchAllCbedOperation() {
            const res = await Req(`api/cbed/operation`);
            if (!res.ok) return [];
            return await res.json();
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
        async getAllChildrensListCbed(data) {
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
        async fetchDeficit(data) {
            try {
                const result = await Req(`api/cbed/deficits`, {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                if (!result.ok) return false;

                const res = await result.json();

                this.addDeficit(res);

                return result;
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
            if (data.page === 1) {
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
        addAllCbedPagination(cbed: IPaginationReturnData) {
            this._cbed = this._cbed.concat(cbed.rows);
            this._cbedCount = cbed.count;
        },
        addDeficitPagination(cbed: IPaginationReturnData) {
            this._deficits = this._deficits.concat(cbed.rows);
            this._deficitsCount = cbed.count;
        },
        setDeficitPagination(res: IPaginationReturnData) {
            this._deficits = res.rows;
            this._deficitsCount = res.count;
        },
        setCbedPagination(res: IPaginationReturnData) {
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
            if (!this._middleware_state.length) this._middleware_state = this._cbed;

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
                                if (uu.id == cb.id) cbed_new['kolvo_for_product'] = uu.quantity;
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
        changeStatusDeficitCbed(status) {
            if (this._middleware_state.length < 1)
                this._middleware_state = this._cbed;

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
            if (this._middleware_state.length < 1)
                this._middleware_state = this._cbed;

            this._cbed = this._middleware_state;
            if (props.status == 'Все') return false;

            this._cbed = this._cbed.filter(el => {
                if (props.status == 'Общий' && el.deficit < 0) return el;
                if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0)
                    return el;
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
            const updatedRows = result.map(cbed => {
                return {
                    ...cbed,
                    my_kolvo: myQuantityForDeficit(cbed, IzdType.cbed)
                };
            });

            this.addAllCbed(updatedRows);
        },
        /**
         * Очищаем польностью стор
         */
        resetState() {
            Object.assign(this, defaultState);
        }
    }
});
