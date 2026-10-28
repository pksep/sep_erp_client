import type {
  CompaniesPaginationDtoZodType,
  ModelCompany
} from '@pksep/zod-shared';

export interface ICompanyTable {
  allCompanies: ModelCompany[];
  allCompaniesCount: number;
  fetchAllCompaniesPagination: (
    data: Partial<CompaniesPaginationDtoZodType>
  ) => Promise<boolean | null>;
  clearCompanyPagination: () => void;
}
