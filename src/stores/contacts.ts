import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import {
  CreateContactDtoZodType,
  UpdateContactDtoZodType
} from '@sep-erp-server/zod-shared/dist/contact';
import { isArray } from 'lodash';
import { IContactWithCompany } from '@/stores/interfaces/contacts';
import { IShortCompany } from '@/stores/interfaces/company';
import { IOneContactDto } from '@/stores/dto/contacts/one-contact-dto';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';

export const useContactsStore = defineStore('contacts', {
  state: () => ({
    _contacts: [] as IContactWithCompany[],
    _contactsCount: 0,
    _oneContact: null as IContactWithCompany | null
  }),
  getters: {
    allContacts: (state): IContactWithCompany[] => state._contacts,
    allContactsCount: (state): number => state._contactsCount,
    getOneContact: (state): IContactWithCompany => state._oneContact
  },
  actions: {
    async fetchAllContactsPagination(data) {
      const res = await Req(`api/contacts/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      if (data.page === 0) {
        this._contacts = result.rows;
      } else {
        this._contacts.push(...result.rows);
      }
      this._contactsCount = result.count;
      return true;
    },
    async fetchOneContact(id: number): Promise<IOneContactDto | null> {
      const res = await Req(`api/contacts/${id}`);
      if (!res.ok) return null;

      const result = await res.json();

      this._oneContact = result;
      return result;
    },
    async fetchIncludesContact(
      id: number,
      includes: string[]
    ): Promise<IShortCompany[] | null> {
      const res = await Req(`api/contacts/include`, {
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
      if (!res.ok) return null;

      const result = await res.json();
      this._oneContact = {
        ...this._oneContact,
        ...result
      };

      return result;
    },
    async addContact(
      contact: CreateContactDtoZodType
    ): Promise<IContactWithCompany | false> {
      const res = await Req(`api/contacts`, {
        method: 'post',
        body: JSON.stringify(contact),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при создании контакт', 'e');
        return false;
      }

      showMessage('Успешно', 'Контакт успешно создан', 's');
      const result = await res.json();

      const resCompanies = await this.fetchIncludesContact(result.id, [
        'companies'
      ]);

      if (resCompanies) {
        const companies = resCompanies.companies;

        if (companies.length !== 0) {
          result.companies = companies;
          result.type = companies[0].type;
        } else {
          result.companies = [];
          result.type = EnumCompanyType.buyer;
        }
      }
      this._contacts.push(result);

      return result;
    },
    async updateContact(
      contact: UpdateContactDtoZodType
    ): Promise<IContactWithCompany | false> {
      const res = await Req(`api/contacts`, {
        method: 'put',
        body: JSON.stringify(contact),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при обновлении контакт', 'e');
        return false;
      }

      showMessage('Успешно', 'Контакт успешно обновлён', 's');

      const result = await res.json();
      this._contacts = this._contacts.map(c =>
        c.id === result.id ? { ...c, ...result } : c
      );
      this._oneContact = null;

      return result;
    },
    async deleteContactById(id: number): Promise<boolean> {
      const res = await Req(`api/contacts/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при удалении контакт', 'e');
        return false;
      }

      showMessage('Успешно', 'Контакт успешно перенесен в архив', 's');

      this._contacts = this._contacts.filter(c => c.id !== id);
      this._oneContact = null;
      return true;
    },
    async bulkDeleteContactsById(ids: number[]): Promise<boolean> {
      const res = await Req(`api/contacts/bulk/${ids.toString()}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при удалении контакт', 'e');
        return false;
      }

      const label =
        ids.length > 1
          ? 'Контакты успешно перенесены в архив'
          : 'Контакт успешно перенесен в архив';

      showMessage('Успешно', label, 's');

      this._contacts = this._contacts.filter(c => !ids.includes(c.id));
      this._oneContact = null;
      return true;
    },

    /**
     * Функция для обновления в лайв режиме элементов в уже скаченном массиве
     * @param {number} id
     */
    async updateContactInList(id: number[] | number): Promise<void> {
      const existingContacts = this._contacts.filter(contact => {
        if (isArray(id)) {
          return id.includes(contact.id);
        }
        return contact.id === id;
      });

      const requests = [];

      existingContacts.forEach(contact => {
        requests.push(
          (async () => {
            const newData = await this.fetchOneContact(contact.id);

            if (newData) {
              Object.assign(contact, newData);
            }
          })()
        );
      });

      await Promise.all(requests);
    }
  }
});
