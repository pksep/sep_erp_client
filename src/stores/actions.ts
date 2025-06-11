import { IAction } from '@/components/Actions/interfaces/interfaces';
import ActionsByParamDto from '@/stores/dto/actions/actions-by-param.dto';
import { TPaginationActions } from '@/stores/interfaces/actions';
import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useActionsStore = defineStore('actions', {
  state: () => ({
    _actions: [] as IAction[],
    _actionsCount: 0 as number
  }),
  getters: {
    getActions: state => state._actions,
    getActionsCount: state => state._actionsCount
  },
  actions: {
    /**
     *
     * @param {*} data: {
     *    type_object?: string,
     *    id_object?: string,
     *    responsible_id?: number,
     *    offset: number,
     * }
     * @returns
     */
    async fetchActionsByObject(
      data: ActionsByParamDto
    ): Promise<TPaginationActions> {
      const res = await Reqi(`api/actions/get-by-params`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (res) {
        if (data.offset === 0) {
          this.setActionsPagination(res);
        } else {
          this.addActionsPagination(res);
        }
      }
      return res;
    },
    addActionsPagination(result: TPaginationActions) {
      this._actions = this._actions.concat(result.rows);
      this._actionsCount = result.rows.length ? result.count : 0;
    },
    setActionsPagination(result: TPaginationActions) {
      this._actions = result.rows;
      this._actionsCount = result.rows.length ? result.count : 0;
    },
    clearAllActions() {
      this._actions = [];
      this._actionsCount = 0;
    }
  }
});
