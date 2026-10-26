import useCompany from '@/api/company';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { isHttpError } from '@pksep/reqi';
import type {
  IPaginationReturnData,
  CompaniesPaginationDtoZodType,
  CreateCompanyDtoZodType,
  ModelCompany,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';

const companyApi = useCompany();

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
    /** Загружает страницу компаний и обновляет локальный список. */
    async fetchAllCompaniesPagination(
      data: Partial<CompaniesPaginationDtoZodType>
    ): Promise<boolean | null> {
      try {
        // Сохраняем прежнюю нормализацию строки поиска перед отправкой DTO.
        const res = await companyApi.fetchAllCompaniesPagination({
          ...data,
          searchString: data?.searchString ? data?.searchString.trim() : ''
        });

        if (!res) return null;

        // Первая страница заменяет список, последующие страницы его дополняют.
        if (!data.page) {
          this.clearCompanyPagination();
        }

        this.addCompanyPagination(res);

        return true;
      } catch (error) {
        // HTTP-ошибка по-прежнему даёт вызывающему коду неуспешный результат.
        if (!isHttpError(error)) throw error;

        return null;
      }
    },

    /** Загружает выбранную компанию в локальное состояние. */
    async fetchOneCompany(id: number): Promise<boolean> {
      try {
        // Пустой ответ не заменяет ранее выбранную компанию.
        const res = await companyApi.fetchOneCompany(id);
        if (!res) return false;

        this._oneCompany = res;
        return true;
      } catch (error) {
        // Сохраняем прежний булев результат при ошибке HTTP.
        if (!isHttpError(error)) throw error;

        return false;
      }
    },

    /** Догружает запрошенные связи выбранной компании. */
    async fetchIncludesCompany(
      id: number,
      includes: string[]
    ): Promise<boolean> {
      try {
        // Канонический API-метод передаёт id и список связей серверу.
        const res = await companyApi.fetchIncludesCompany(id, includes);
        if (!res) return false;

        this._oneCompany = {
          ...this._oneCompany,
          ...res
        };

        return true;
      } catch (error) {
        // Не меняем карточку после неуспешного HTTP-ответа.
        if (!isHttpError(error)) throw error;

        return false;
      }
    },

    /** Создаёт компанию и добавляет её в текущий список. */
    async addCompany(company: CreateCompanyDtoZodType): Promise<boolean> {
      try {
        // Сервер создаёт компанию и возвращает запись для локального списка.
        const res = await companyApi.fetchCreateCompany(company);
        if (!res) {
          showMessage('', 'Произошла ошибка при создании компания', 'e');
          return false;
        }

        showMessage('Успешно', 'Компания успешно создана', 's');

        this._companies.push(res);

        return true;
      } catch (error) {
        // HTTP-ошибка сохраняет прежнее уведомление об отказе создания.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при создании компания', 'e');
        return false;
      }
    },

    /** Обновляет компанию в списке и сбрасывает выбранную карточку. */
    async updateCompany(company: UpdateCompanyDtoZodType): Promise<boolean> {
      try {
        // Сохраняем обновление через существующий серверный сценарий.
        const res = await companyApi.fetchUpdateCompany(company);
        if (!res) {
          showMessage('', 'Произошла ошибка при обновлении компании', 'e');
          return false;
        }

        showMessage('Успешно', 'Компания успешно обновлена', 's');

        this._companies = this._companies.map(c =>
          c.id === res?.id ? res : c
        );
        this._oneCompany = null;

        return true;
      } catch (error) {
        // HTTP-ошибка не должна заменять локальную запись.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при обновлении компании', 'e');
        return false;
      }
    },

    /** Архивирует компанию и удаляет её из текущего списка. */
    async deleteCompanyById(id: number): Promise<boolean> {
      try {
        // API возвращает запись после серверного архивирования.
        const res = await companyApi.fetchDeleteCompany(id);
        if (!res) {
          showMessage('', 'Произошла ошибка при удалении компания', 'e');
          return false;
        }

        showMessage('Успешно', 'Компания успешно удалён', 's');

        this._companies = this._companies.filter(c => c.id !== id);
        this._oneCompany = null;
        return true;
      } catch (error) {
        // HTTP-ошибка оставляет компанию в локальном списке.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при удалении компания', 'e');
        return false;
      }
    },

    /** Архивирует выбранные компании и удаляет их из текущего списка. */
    async bulkDeleteCompaniesById(ids: number[]): Promise<boolean> {
      try {
        // Сервер архивирует весь набор в одной транзакции.
        const res = await companyApi.fetchBulkDeleteCompaniesById(ids);
        if (!res) {
          showMessage('', 'Произошла ошибка при удалении компания', 'e');
          return false;
        }

        showMessage('Успешно', 'Компании успешно удалены', 's');

        this._companies = this._companies.filter(c => !ids.includes(c.id));
        this._oneCompany = null;
        return true;
      } catch (error) {
        // HTTP-ошибка сохраняет список и прежнее уведомление.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при удалении компания', 'e');
        return false;
      }
    },

    /** Добавляет страницу компаний и обновляет счётчик. */
    addCompanyPagination(result: IPaginationReturnData<ModelCompany>): void {
      // Пустая последующая страница завершает пагинацию прежним способом.
      this._companies = this._companies.concat(result.rows);
      this._companiesCount = result.rows.length ? result.count : 0;
    },

    /** Очищает список и счётчик перед первой страницей или сменой фильтров. */
    clearCompanyPagination(): void {
      // Карточка выбранной компании при очистке списка остаётся прежней.
      this._companies = [];
      this._companiesCount = 0;
    }
  }
});
