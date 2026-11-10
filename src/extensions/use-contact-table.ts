import { reactive } from 'vue';
import { isHttpError } from '@pksep/reqi';
import useContacts from '@/api/contacts';
import { useTableRows } from './use-table-rows';
import type { IContactWithCompany } from '@/stores/interfaces/contacts';
import type { IContactTable } from './interface/contact-table';

/** Хранит контакты одного окна выбора независимо от редактируемого списка. */
export function useContactTable(): IContactTable {
  const { rows: allContacts, count: allContactsCount } =
    useTableRows<IContactWithCompany>();
  const api = useContacts();

  /** Заменяет первую страницу и добавляет следующие после успешного запроса. */
  const fetchAllContactsPagination: IContactTable['fetchAllContactsPagination'] =
    async data => {
      try {
        const result = await api.fetchAllContactsPagination(data);
        if (!result) return false;

        // Изменение фильтра контактов не перезаписывает основной список.
        allContacts.value =
          data.page === 0 ? result.rows : allContacts.value.concat(result.rows);
        allContactsCount.value = result.count;

        return true;
      } catch (error) {
        // HTTP-ошибка сохраняет строки и исходный булев контракт.
        if (!isHttpError(error)) throw error;

        return false;
      }
    };

  return reactive({
    allContacts,
    allContactsCount,
    fetchAllContactsPagination
  });
}
