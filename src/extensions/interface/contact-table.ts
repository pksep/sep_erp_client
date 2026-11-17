import type { IContactWithCompany } from '@/stores/interfaces/contacts';
import type { TContactsPaginationRequest } from '@/api/interface/contacts.interface';

export interface IContactTable {
  allContacts: IContactWithCompany[];
  allContactsCount: number;
  fetchAllContactsPagination: (
    data: TContactsPaginationRequest
  ) => Promise<boolean>;
}
