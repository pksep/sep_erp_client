import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  CreateMarkDto,
  GetMarkForModalDto,
  GetMarkForOperationType,
  GetResultWorkingPaginationDto,
  IPaginationReturnData,
  ModelMarks,
  QueueStatusEnum,
  UpdateMarkDto
} from '@sep-erp-server/zod-shared';
import { IMarkResult } from '@/stores/interfaces/mark/interfaces';
import { showMessage } from '@/utils';

export const useMarkStore = defineStore('mark', {
  state: () => ({
    _marks: [] as IMarkResult[],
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
    async fetchResultWorkMarks(data: GetResultWorkingPaginationDto): Promise<
      | (IPaginationReturnData<ModelMarks> & {
          resultTime: { preTime: number; mainTime: number; helperTime: number };
        })
      | null
    > {
      const res = await Reqi(`api/marks/resultworks/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (data.page === 0) {
        this.setMarksPagination(res);
      } else {
        this.addMarksPagination(res);
      }
      return res;
    },

    async fetchCreateMarks(
      data: CreateMarkDto & { date_build: Date }
    ): Promise<ModelMarks> {
      const res = await Req(`api/marks/mark`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (res.ok && result.status === QueueStatusEnum.completed) {
        showMessage('', 'Отметка успешно создана', 's');
        return result?.data;
      } else {
        showMessage('', 'Произошла ошибка при создании отметки', 'e');
        return null;
      }
    },
    async fetchOneMark(id: number, isIncludeBan = false) {
      const res = await Req(`api/marks/mark/${isIncludeBan}/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchUpdateMarks(data: UpdateMarkDto): Promise<ModelMarks> {
      const res = await Req(`api/marks/mark`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (res.ok && result.status === QueueStatusEnum.completed) {
        showMessage('', 'Отметка успешно обновлена', 's');
        return result?.data;
      } else {
        showMessage('', 'Произошла ошибка при обновлении отметки', 'e');
        return null;
      }
    },
    async fetchBanMarks(id: number): Promise<ModelMarks> {
      const res = await Reqi(`api/marks/delete/mark/${id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json'
        }
      });
      if (res) return await res;
      return null;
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
