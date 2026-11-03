import { reactive } from 'vue';
import { isHttpError } from '@pksep/reqi';
import useCompany from '@/api/company';
import { useTableRows } from './use-table-rows';
import type { ModelCompany } from '@pksep/zod-shared';
import type { ICompanyTable } from './interface/company-table';

/** Изолирует выбор компаний, покупателей или поставщиков от основного списка. */
export function useCompanyTable(): ICompanyTable {
  const {
    rows: allCompanies,
    count: allCompaniesCount,
    clear: clearCompanyPagination
  } = useTableRows<ModelCompany>();
  const api = useCompany();

  /** Загружает страницу с прежними фильтрами и нормализацией поиска. */
  const fetchAllCompaniesPagination: ICompanyTable['fetchAllCompaniesPagination'] =
    async data => {
      try {
        const result = await api.fetchAllCompaniesPagination({
          ...data,
          searchString: data?.searchString ? data.searchString.trim() : ''
        });
        if (!result) return null;

        // Первая страница заменяет выборку только после успешного ответа.
        allCompanies.value = !data.page
          ? result.rows
          : allCompanies.value.concat(result.rows);
        allCompaniesCount.value = result.rows.length ? result.count : 0;

        return true;
      } catch (error) {
        // Сохраняем прежний результат HTTP-ошибки и последнюю успешную выборку.
        if (!isHttpError(error)) throw error;

        return null;
      }
    };

  return reactive({
    allCompanies,
    allCompaniesCount,
    fetchAllCompaniesPagination,
    clearCompanyPagination
  });
}
