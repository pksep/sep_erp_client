import { Reqi } from '@/utils/req';
import {
  AddCommentEntityDtoType,
  IPaginationReturnData,
  ModelComment,
  ThreadEntityPaginationDtoType
} from '@sep-erp-server/zod-shared';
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
    async fetchCommentEntities(
      data: ThreadEntityPaginationDtoType
    ): Promise<IPaginationReturnData<ModelComment>> {
      this._loading = true;
      const result = await Reqi(
        `api/comments/by-entity/${data.entityType}/${data.entityId}`,
        { query: { page: data.page } }
      );

      if (data.page) {
        this.pushCommentsEntities(result);
      } else {
        this.setCommentEntities(result);
      }

      return result;
    },

    async fetchOneThread(id: string): Promise<ModelComment> {
      this._loading = true;
      const result = await Reqi(`api/comments/by-thread/${id}`);

      this.setThreadEntity(result);

      return result;
    },

    async createCommentEntity(
      data: AddCommentEntityDtoType
    ): Promise<ModelComment> {
      const result = await Reqi(`api/comments/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (data.thread_id) {
        this.pushCommentEntitiesReply(result, data.thread_id);
      } else {
        this.unshiftCommentEntities(result);
      }

      return result;
    },

    setCommentEntities(data: IPaginationReturnData<ModelComment>): void {
      this._commentEntities = data.rows;
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    setThreadEntity(data: ModelComment): void {
      this._commentEntities = this._commentEntities.map(item =>
        item.thread_id === data.thread_id ? data : item
      );
    },

    setLength(threadId: string, length: number): void {
      this._commentEntities.find(
        comment => comment.thread_id === threadId
      ).replies.length = length;
    },

    pushCommentsEntities(data: IPaginationReturnData<ModelComment>): void {
      this._commentEntities = [...this._commentEntities, ...data.rows];
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    unshiftCommentEntities(data: ModelComment): void {
      this._commentEntities.unshift(data);
    },

    pushCommentEntitiesReply(data: ModelComment, id: string): void {
      const replies = this._commentEntities.find(
        item => item.thread_id === id
      ).replies;
      if (!replies) {
        this._commentEntities.find(item => item.thread_id === id).replies = [];
      }
      this._commentEntities
        .find(item => item.thread_id === id)
        .replies.push(data);
    },
    reset() {
      this._commentEntities = [];
      this._loading = false;
    }
  }
});
