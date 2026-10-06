import useContactsApi from '@/api/contacts';
import type { TContactsPaginationRequest } from '@/api/interface/contacts.interface';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { isArray } from 'lodash';
import { isHttpError } from '@pksep/reqi';
import { EnumCompanyType } from '@pksep/zod-shared';
import type { IContactWithCompany } from '@/stores/interfaces/contacts';
import type { IOneContactDto } from '@/stores/dto/contacts/one-contact-dto';
import type {
  CreateContactDtoZodType,
  UpdateContactDtoZodType
} from '@pksep/zod-shared';

const contactsApi = useContactsApi();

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
    /** Загружает страницу контактов и обновляет текущий список. */
    async fetchAllContactsPagination(
      data: TContactsPaginationRequest
    ): Promise<boolean> {
      try {
        // Сервер возвращает страницу по исходным фильтрам клиента.
        const res = await contactsApi.fetchAllContactsPagination(data);
        if (!res) return false;

        // Первая страница заменяет список, остальные страницы дополняют его.
        if (data.page === 0) {
          this._contacts = res.rows;
        } else {
          this._contacts.push(...res.rows);
        }
        this._contactsCount = res.count;
        return true;
      } catch (error) {
        // Неуспешный HTTP-ответ по-прежнему даёт false без изменения списка.
        if (!isHttpError(error)) throw error;

        return false;
      }
    },

    /** Загружает выбранный контакт и сохраняет его в store. */
    async fetchOneContact(id: number): Promise<IContactWithCompany | null> {
      try {
        // Отсутствующий контакт не заменяет локальную карточку.
        const res = await contactsApi.fetchOneContact(id);
        if (!res) return null;

        this._oneContact = res;
        return res;
      } catch (error) {
        // HTTP-ошибка сохраняет прежний null-результат метода.
        if (!isHttpError(error)) throw error;

        return null;
      }
    },

    /** Догружает связанные записи выбранного контакта. */
    async fetchIncludesContact(
      id: number,
      includes: string[]
    ): Promise<IOneContactDto | null> {
      try {
        // Сохраняем прежнее объединение ответа с локальной карточкой.
        const res = await contactsApi.fetchIncludesContact(id, includes);
        if (!res) return null;

        this._oneContact = {
          ...this._oneContact,
          ...res
        };

        return res;
      } catch (error) {
        // Неуспешный HTTP-ответ не изменяет карточку.
        if (!isHttpError(error)) throw error;

        return null;
      }
    },

    /** Создаёт контакт, догружает компании и добавляет его в список. */
    async addContact(
      contact: CreateContactDtoZodType
    ): Promise<IContactWithCompany | false> {
      try {
        // Сервер создаёт контакт и возвращает его идентификатор.
        const res = await contactsApi.fetchCreateContact(contact);
        if (!res) {
          showMessage('', 'Произошла ошибка при создании контакт', 'e');
          return false;
        }

        showMessage('Успешно', 'Контакт успешно создан', 's');

        // После создания запрашиваем связанные компании прежним маршрутом.
        const resCompanies = await this.fetchIncludesContact(res.id, [
          'companies'
        ]);

        if (resCompanies) {
          const companies = resCompanies.companies;

          if (companies.length !== 0) {
            res.companies = companies;
            res.type = companies[0].type;
          } else {
            res.companies = [];
            res.type = EnumCompanyType.buyer;
          }
        }
        this._contacts.push(res);

        return res;
      } catch (error) {
        // HTTP-ошибка создания сохраняет прежнее уведомление и false.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при создании контакт', 'e');
        return false;
      }
    },

    /** Обновляет контакт в списке и сбрасывает выбранную карточку. */
    async updateContact(
      contact: UpdateContactDtoZodType
    ): Promise<IContactWithCompany | false> {
      try {
        // Сервер обновляет контакт и его связи с компаниями.
        const res = await contactsApi.fetchUpdateContact(contact);
        if (!res) {
          showMessage('', 'Произошла ошибка при обновлении контакта', 'e');
          return false;
        }

        showMessage('Успешно', 'Контакт успешно обновлён', 's');

        this._contacts = this._contacts.map(c =>
          c.id === res.id ? { ...c, ...res } : c
        );
        this._oneContact = null;

        return res;
      } catch (error) {
        // HTTP-ошибка не изменяет локальный список контактов.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при обновлении контакта', 'e');
        return false;
      }
    },

    /** Архивирует контакт и удаляет его из текущего списка. */
    async deleteContactById(id: number): Promise<boolean> {
      try {
        // Ответ сервера подтверждает успешное архивирование контакта.
        const res = await contactsApi.fetchDeleteContact(id);
        if (!res) {
          showMessage('', 'Произошла ошибка при удалении контакта', 'e');
          return false;
        }

        showMessage('Успешно', 'Контакт успешно перенесен в архив', 's');

        this._contacts = this._contacts.filter(c => c.id !== id);
        this._oneContact = null;
        return true;
      } catch (error) {
        // HTTP-ошибка оставляет контакт в текущем списке.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при удалении контакта', 'e');
        return false;
      }
    },

    /** Архивирует выбранные контакты и удаляет их из текущего списка. */
    async bulkDeleteContactsById(ids: number[]): Promise<boolean> {
      try {
        // Сервер архивирует выбранные контакты одной транзакцией.
        const res = await contactsApi.fetchBulkDeleteContacts(ids);
        if (!res) {
          showMessage('', 'Произошла ошибка при удалении контакта', 'e');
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
      } catch (error) {
        // HTTP-ошибка сохраняет список и прежнее уведомление.
        if (!isHttpError(error)) throw error;

        showMessage('', 'Произошла ошибка при удалении контакта', 'e');
        return false;
      }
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

      const requests: Promise<void>[] = [];

      existingContacts.forEach(contact => {
        requests.push(
          (async (): Promise<void> => {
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
