import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { GetMarkForModalDto } from '@/stores/dto/marks/get-data-modal-mark-object.dto';
import { IGetMarkForOperation } from '@/stores/interfaces/mark/interfaces';

export const useMarkStore = defineStore('mark', {
  state: () => ({}),
  getters: {},
  actions: {
    /**
     * Возвращает объект данных,
     * необходимых для работы модального окна добавления отметки о выполнении
     */
    async fetchGetDataModelMarkObject(
      data: GetMarkForModalDto
    ): Promise<IGetMarkForOperation | boolean> {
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
    async fetchCreateMarks(data) {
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
    async fetchOneMark(id) {
      const res = await Req(`api/marks/mark/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchUpdateMarks(data) {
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
    }
  }
});
