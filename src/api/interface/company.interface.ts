import type {
  CompaniesPaginationDtoZodType,
  CreateCompanyDtoZodType,
  IPaginationReturnData,
  ModelCompany,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';

/** Контракт существующих маршрутов компаний. */
export interface ICompanyApi {
  fetchAllCompaniesPagination(
    data: Partial<CompaniesPaginationDtoZodType>
  ): Promise<IPaginationReturnData<ModelCompany>>;
  fetchOneCompany(id: number): Promise<ModelCompany>;
  fetchIncludesCompany(
    id: number,
    includes: string[]
  ): Promise<Partial<ModelCompany>>;
  fetchCreateCompany(data: CreateCompanyDtoZodType): Promise<ModelCompany>;
  fetchUpdateCompany(data: UpdateCompanyDtoZodType): Promise<ModelCompany>;
  fetchDeleteCompany(id: number): Promise<ModelCompany>;
  fetchBulkDeleteCompaniesById(ids: number[]): Promise<boolean>;
}
