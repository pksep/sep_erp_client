import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import {
  CompaniesPaginationDtoZodType,
  CreateCompanyDtoZodType,
  ModelCompany,
  UpdateCompanyDtoZodType
} from '@sep-erp-server/zod-shared/dist/company';
import {
  IPaginationReturnData,
  ModelDocuments
} from '@sep-erp-server/zod-shared';

export const useCompanyStore = defineStore('company', {
  state: () => ({
    _companies: [] as ModelCompany[],
    _companiesCount: 0,
    _oneCompany: null as ModelCompany | null
  }),
  getters: {
    allCompanies: (state): ModelCompany[] => state._companies,
    allCompaniesCount: (state): number => state._companiesCount,
    getOneCompany: (state): ModelCompany => state._oneCompany
  },
  actions: {
    async fetchAllCompaniesPagination(data: CompaniesPaginationDtoZodType) {
      const res = await Req(`api/companies/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data,
          searchString: data?.searchString ? data?.searchString.trim() : ''
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.addCompanyPagination(result);

      return true;
    },
    async fetchOneCompany(id: number): Promise<boolean> {
      const res = await Req(`api/companies/${id}`);
      if (!res.ok) return false;

      this._oneCompany = await res.json();
      return true;
    },
    async fetchIncludesCompany(
      id: number,
      includes: string[]
    ): Promise<boolean> {
      const res = await Req(`api/companies/include`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id,
          includes
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      this._oneCompany = {
        ...this._oneCompany,
        ...result
      };

      return true;
    },
    async addCompany(company: CreateCompanyDtoZodType): Promise<boolean> {
      const res = await Req(`api/companies`, {
        method: 'post',
        body: JSON.stringify(company),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при создании компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компания успешно создан', 's');
      const result = await res.json();
      this._companies.push(result);

      return true;
    },
    async updateCompany(company: UpdateCompanyDtoZodType): Promise<boolean> {
      const res = await Req(`api/companies`, {
        method: 'put',
        body: JSON.stringify(company),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при обновлении компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компания успешно обновлён', 's');

      const result = await res.json();
      this._companies = this._companies.map(c =>
        c.id === result.id ? result : c
      );
      this._oneCompany = null;

      return true;
    },
    async deleteCompanyById(id: number): Promise<boolean> {
      const res = await Req(`api/companies/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при удалении компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компания успешно удалён', 's');

      this._companies = this._companies.filter(c => c.id !== id);
      this._oneCompany = null;
      return true;
    },
    async bulkDeleteCompaniesById(ids: number[]): Promise<boolean> {
      const res = await Req(`api/companies/bulk/${ids.toString()}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при удалении компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компании успешно удалены', 's');

      this._companies = this._companies.filter(c => !ids.includes(c.id));
      this._oneCompany = null;
      return true;
    },
    async attachFileToCompany(
      companyId: number,
      documentId: number
    ): Promise<ModelDocuments | null> {
      const res = await Req(`api/documents/attach-to-entity`, {
        method: 'post',
        body: JSON.stringify({
          idEntity: companyId,
          idDocument: documentId,
          typeEntity: 'company'
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },

    addCompanyPagination(result: IPaginationReturnData<ModelCompany>) {
      this._companies = this._companies.concat(result.rows);
      this._companiesCount = result.rows.length ? result.count : 0;
    },
    clearCompanyPagination() {
      this._companies = [];
      this._companiesCount = 0;
    }
  }
});
