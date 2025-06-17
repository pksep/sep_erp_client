import Req from '@/utils/req';
import { ModelIssue, UpCreateIssueDtoType } from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useIssueStore = defineStore('issue', {
  state: () => ({
    _issues: [],

    _forMeIssue: [],
    _myIssues: [],
    _myController: [],

    _instansForMe: [],
    _instansToMe: [],
    _instansControllerMe: [],
    _statusList: ['', 'Новое', 'В работе', 'Просроченно', 'Выполнено']
  }),
  getters: {
    getForMeIssue: state => state._forMeIssue,
    getMyIssues: state => state._myIssues,
    getMyController: state => state._myController
  },
  actions: {
    async createIssue(data: {
      data: UpCreateIssueDtoType;
      user_id: number;
    }): Promise<ModelIssue> {
      const res = await Req(`api/issue`, {
        method: 'post',
        body: data.data
      });
      if (!res.ok) return null;
      const result = await res.json();
      this.pushNewIssue(result);
      this.issueTypesMutation(data.user_id);
      return result;
    },
    async updateIssue(data: {
      data: UpCreateIssueDtoType;
      user_id: number;
    }): Promise<ModelIssue> {
      const res = await Req(`api/issue`, {
        method: 'PUT',
        body: data.data
      });

      if (!res.ok) return null;
      const result = await res.json();
      this.updateIssueMutation(result);
      this.issueTypesMutation(data.user_id);
      return result;
    },
    async fetchIssueList(userId: number): Promise<ModelIssue> {
      const res = await Req(`api/issue`);
      if (!res.ok) return null;
      const result = await res.json();
      this.addAllIssues(result);
      this.issueTypesMutation(userId);
      return result;
    },

    async getOneIssue(issueId: number): Promise<ModelIssue> {
      const res = await Req(`api/issue/${issueId}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    addAllIssues(result) {
      this._issues = result;
    },
    pushNewIssue(issue) {
      this._issues.push(issue);
    },
    updateIssueMutation(issue) {
      for (const inx in this._issues) {
        if (this._issues[inx].id == issue.id) this._issues[inx] = issue;
      }
    },
    issueTypesMutation(userId) {
      this._forMeIssue = [];
      this._myController = [];
      this._myIssues = [];

      this._issues.filter(issue => {
        // задачи для меня
        if (issue.users && issue.users.length) {
          issue.users.forEach(user => {
            if (user.id == userId) this._forMeIssue.push(issue);
          });
        }
        // где я контроллер
        if (issue.controllers && issue.controllers.length) {
          issue.controllers.forEach(controller => {
            if (controller.id == userId) this._myController.push(issue);
          });
        }
        // которые я создал
        if (issue.sourse) {
          try {
            const issuePars = JSON.parse(issue.sourse);
            if (issuePars.id == userId) this._myIssues.push(issue);
          } catch (e) {
            console.error(e);
          }
        }
      });
    }
  }
});
