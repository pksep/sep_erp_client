import type {
  ContactPaginationDtoZodType,
  CreateContactDtoZodType,
  IPaginationReturnData,
  ModelContact,
  UpdateContactDtoZodType
} from '@pksep/zod-shared';
import type { IContactWithCompany } from '@/stores/interfaces/contacts';
import type { IOneContactDto } from '@/stores/dto/contacts/one-contact-dto';

/** Фильтры клиента сохраняют значения из существующего фильтра и query. */
export type TContactsPaginationRequest = Partial<
  Omit<ContactPaginationDtoZodType, 'filterByTypes'>
> & {
  filterByTypes?: string[];
  isSortedByOwn?: boolean;
  isFilteredByInboundSupplier?: boolean;
};

/** Контракт существующих маршрутов контактов. */
export interface IContactsApi {
  fetchAllContactsPagination(
    data: TContactsPaginationRequest
  ): Promise<IPaginationReturnData<IContactWithCompany>>;
  fetchOneContact(id: number): Promise<IContactWithCompany>;
  fetchIncludesContact(id: number, includes: string[]): Promise<IOneContactDto>;
  fetchCreateContact(
    data: CreateContactDtoZodType
  ): Promise<IContactWithCompany>;
  fetchUpdateContact(
    data: UpdateContactDtoZodType
  ): Promise<IContactWithCompany>;
  fetchDeleteContact(id: number): Promise<ModelContact>;
  fetchBulkDeleteContacts(ids: number[]): Promise<boolean>;
}
