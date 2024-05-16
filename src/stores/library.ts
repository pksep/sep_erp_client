import Req from '../js/req';
import { defineStore } from 'pinia';

export const useLibraryStore = defineStore('library', {
  state: () => ({
    _chapter: [],
    _links: [],
    _instansLinks: []
  }),
  getters: {
    getChapter: state => state._chapter,
    getLinks: state => state._links
  },
  actions: {
    async createChapter(data) {
      const res = await Req(`api/library/chapter`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: data })
      });
      if (!res.ok) return false;
      const result = await res.json();
      this.mutationsAddChapter(result);
    },
    async updateChapter(data) {
      return await Req(`api/library/chapter/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    },
    async getAllChapter() {
      const res = await Req(`api/library/chapter`);
      if (!res.ok) return false;
      const result = await res.json();
      this.mutationsAllChapter(result);
      return result;
    },
    async removeChapter(id) {
      const res = await Req(`api/library/chapter/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.mutationsRemoveChapter(id);
    },
    async saveNewLink(data) {
      const res = await Req(`api/library/links`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      this.pushOneLinks(result);
      return result;
    },
    async updateFileLink(data) {
      const res = await Req(`api/library/links`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;
      const result = await res.json();
      this.updateLinks(result);
      return result;
    },
    async getAllLinks() {
      const res = await Req(`api/library/links`);
      if (!res.ok) return false;
      const result = await res.json();
      this.pushAllLinks(result);
      return result;
    },
    async fetchToBanLinks(id) {
      const res = await Req(`api/library/links/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;
      this.toBanLinks(id);
      return true;
    },
    async addLinkToFavorite(data) {
      const res = await Req(
        `api/library/links/favorite/${data.user_id}/${data.links_id}`
      );

      if (!res.ok) return false;
      this.clearInstans();
      this.getAllChapter();
      this.getAllLinks();
    },
    mutationsAddChapter(chapter) {
      this._chapter.push(chapter);
    },
    mutationsRemoveChapter(id) {
      this._chapter = this._chapter.filter(ch => ch.id != id);
    },
    mutationsAllChapter(chapters) {
      this._chapter = chapters;
    },
    mutationsUpdateChapter(chapter) {
      for (const inx in this._chapter) {
        if (this._chapter[inx].id == chapter.id) this._chapter[inx] = chapter;
      }
    },
    pushOneLinks(links) {
      this._links.push(links);
    },
    pushAllLinks(links) {
      this._links = links.filter(lin => !lin.ban);
    },
    filterLinksToChapter(chapter) {
      if (!chapter.links) return false;
      if (this._instansLinks.length == 0) this._instansLinks = this._links;
      this._links = chapter._links;
    },
    returnAllLinks() {
      this._links = [];
      for (const instans of this._instansLinks) {
        if (!instans.ban) this._links.push(instans);
      }
    },
    clearInstans() {
      this._instansLinks = [];
    },
    toBanLinks(id) {
      this._links = this._links.filter(link => link.id != id);
    },
    updateLinks(link) {
      for (const lin in this._links) {
        if (this._links[lin].id == link.id) this._links[lin] = link;
      }
      for (const lin in this._instansLinks) {
        if (this._instansLinks[lin].id == link.id)
          this._instansLinks[lin] = link;
      }
    }
  }
});
