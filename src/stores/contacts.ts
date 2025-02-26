import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { ModelContact } from '@sep-erp-server/zod-shared';
import { CreateContactDtoZodType } from '@sep-erp-server/zod-shared/dist/contact';
import { UpdateContactDtoZodType } from '../../local-packages/zod-shared';

export const useContactsStore = defineStore('contacts', {
  state: () => ({
    _contacts: [] as ModelContact[],
    _contactsCount: 0,
    _oneContact: null as ModelContact | null
  }),
  getters: {
    allContacts: (state): ModelContact[] => state._contacts,
    allContactsCount: (state): number => state._contactsCount,
    getOneContact: (state): ModelContact => state._oneContact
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
    async fetchOneContact(id: number) {
      const res = await Req(`api/contacts/${id}`);
      if (!res.ok) return false;

      this._oneContact = await res.json();
      return true;
    },
    async fetchIncludesContact(id: number, includes: string[]) {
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
      if (!res.ok) return false;

      const result = await res.json();
      this._oneContact = {
        ...this._oneContact,
        ...result
      };

      return true;
    },
    async addContact(
      contact: CreateContactDtoZodType
    ): Promise<ModelContact | false> {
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
      this._contacts.push(result);

      return result;
    },
    async updateContact(
      contact: UpdateContactDtoZodType
    ): Promise<ModelContact | false> {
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
    async deleteContactById(id: number) {
      const res = await Req(`api/contacts/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при удалении контакт', 'e');
        return false;
      }

      showMessage('Успешно', 'Контакт успешно удалён', 's');

      this._contacts = this._contacts.filter(c => c.id !== id);
      this._oneContact = null;
      return true;
    },
    async bulkDeleteContactsById(ids: number[]) {
      const res = await Req(`api/contacts/bulk/${ids.toString()}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage('', 'Произошла ошибка при удалении контакт', 'e');
        return false;
      }

      showMessage('Успешно', 'Контакты успешно удалены', 's');

      this._contacts = this._contacts.filter(c => !ids.includes(c.id));
      this._oneContact = null;
      return true;
    }
  }
});
