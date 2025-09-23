import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useCommentEntityStore = defineStore('comment-entity', {
  state: () => ({
    _commentEntities: [],
    _commentEntitiesCount: 0,
    _loading: false
  }),
  getters: {
    getCommentEntities: state => state._commentEntities,
    getCommentEntitiesCount: state => state._commentEntitiesCount,
    getLoading: state => state._loading
  },
  actions: {
    async fetchCommentEntities(data): Promise<void> {
      this._loading = true;
      const result = await Reqi(
        `api/comments/by-entity/${data.entityType}/${data.entityId}`,
        { query: { page: data.page } }
      );
      this.setCommentEntities(result);
    },

    async createCommentEntity(data): Promise<void> {
      const result = await Reqi(`api/comments/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      this.unshiftCommentEntities(result);
    },

    setCommentEntities(data): void {
      this._commentEntities = data.rows;
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    unshiftCommentEntities(data): void {
      this._commentEntities.unshift(data);
      this._loading = false;
    },
    reset() {
      this._commentEntities = [];
      this._loading = false;
    }
  }
});
