import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
    CreateMarkDto,
    GetMarkForModalDto,
    GetMarkForOperationType,
    GetResultWorkingPaginationDto,
    IPaginationReturnData,
    ModelMarks,
    UpdateMarkDto
} from '@sep-erp-server/zod-shared';
import { IGetResultWorksPagination } from './interfaces/mark/result-work.interface';

export const useMarkStore = defineStore('mark', {
    state: () => ({
        _marks: [],
        _marksCount: 0
    }),
    getters: {
        getMarks: state => state._marks,
        getMarksCount: state => state._marksCount
    },
    actions: {
        /**
         * Возвращает объект данных,
         * необходимых для работы модального окна добавления отметки о выполнении
         */
        async fetchGetDataModelMarkObject(
            data: GetMarkForModalDto
        ): Promise<GetMarkForOperationType | boolean> {
            const res = await Req('api/marks/marks/operations', {
                method: 'post',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (res.ok) return await res.json();
            return false;
        },
        async fetchResultWorkMarks(
            data: GetResultWorkingPaginationDto
        ): Promise<IPaginationReturnData<IGetResultWorksPagination> | null> {
            const res = await Req(`api/marks/resultworks/`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (!res.ok) return null;

            const result = await res.json();
            if (data.page === 0) {
                this.setMarksPagination(result);
            } else {
                this.addMarksPagination(result);
            }
            return result;
        },
        /**
         * @param {*} _id
         * @returns
         */
        async fetchMarksByOperation(_id) {
            const res = await Req(`api/marks/marks/byoperation/${_id}`);
            if (!res.ok) return false;

            const result = await res.json();
            return result;
        },
        async fetchCreateMarks(data: CreateMarkDto) {
            const res = await Req(`api/marks/mark`, {
                method: 'post',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...data })
            });
            if (res.ok) return await res.json();
            return false;
        },
        async fetchOneMark(id: number, isIncludeBan = false) {
            const res = await Req(`api/marks/mark/${isIncludeBan}/${id}`);
            if (!res.ok) return false;
            const result = await res.json();
            return result;
        },
        async fetchUpdateMarks(data: UpdateMarkDto) {
            const res = await Req(`api/marks/mark`, {
                method: 'put',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...data })
            });
            if (res.ok) return await res.json();
            return false;
        },
        async fetchBanMarks(id) {
            const res = await Reqi(`api/marks/delete/mark/${id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json'
                }
            });
            if (res) return await res;
            return false;
        },
        clearMarksData() {
            this._marks = [];
            this._marksCount = 0;
        },

        addMarksPagination(result: IPaginationReturnData<ModelMarks>): void {
            this._marks = this._marks.concat(result.rows);
            this._marksCount = result.rows.length ? result.count : 0;
        },
        setMarksPagination(result: IPaginationReturnData<ModelMarks>): void {
            this._marks = result.rows;
            this._marksCount = result.count;
        }
    }
});
