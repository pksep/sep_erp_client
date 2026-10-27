import serverApi from '@/utils/api/server-api';
import type {
  CreateContactDtoZodType,
  IPaginationReturnData,
  ModelContact,
  UpdateContactDtoZodType
} from '@pksep/zod-shared';
import type {
  IContactsApi,
  TContactsPaginationRequest
} from '@/api/interface/contacts.interface';
import type { IContactWithCompany } from '@/stores/interfaces/contacts';
import type { IOneContactDto } from '@/stores/dto/contacts/one-contact-dto';

/** Создаёт клиент существующих маршрутов контактов. */
const useContactsApi = (): IContactsApi => {
  /** Загружает страницу контактов по переданным фильтрам. */
  const fetchAllContactsPagination = async (
    data: TContactsPaginationRequest
  ): Promise<IPaginationReturnData<IContactWithCompany>> => {
    // Сервер применяет поиск, фильтры и пагинацию к исходному DTO.
    const response = await serverApi.post('/contacts/pagination', data, {
      parsed: true
    });

    return response;
  };

  /** Загружает контакт вместе с краткими данными его компаний. */
  const fetchOneContact = async (id: number): Promise<IContactWithCompany> => {
    // Сервер дополняет контакт вычисленным списком типов компаний.
    const response = await serverApi.get(`/contacts/${id}`, { parsed: true });

    return response;
  };

  /** Загружает запрошенные связи контакта. */
  const fetchIncludesContact = async (
    id: number,
    includes: string[]
  ): Promise<IOneContactDto> => {
    // Сохраняем тело запроса с id и исходным списком связей.
    const response = await serverApi.post(
      '/contacts/include',
      { id, includes },
      { parsed: true }
    );

    return response;
  };

  /** Создаёт контакт через существующий серверный сценарий. */
  const fetchCreateContact = async (
    data: CreateContactDtoZodType
  ): Promise<IContactWithCompany> => {
    // Сервер создаёт контакт и записывает действие в той же транзакции.
    const response = await serverApi.post('/contacts', data, { parsed: true });

    return response;
  };

  /** Обновляет контакт и его связи с компаниями. */
  const fetchUpdateContact = async (
    data: UpdateContactDtoZodType
  ): Promise<IContactWithCompany> => {
    // Передаём DTO существующему маршруту обновления без изменений.
    const response = await serverApi.put('/contacts', data, { parsed: true });

    return response;
  };

  /** Архивирует один контакт и возвращает серверную запись. */
  const fetchDeleteContact = async (id: number): Promise<ModelContact> => {
    // Маршрут отмечает контакт архивным и записывает действие пользователя.
    const response = await serverApi.delete(`/contacts/${id}`, {
      parsed: true
    });

    return response;
  };

  /** Архивирует несколько контактов одной серверной транзакцией. */
  const fetchBulkDeleteContacts = async (ids: number[]): Promise<boolean> => {
    // Передаём идентификаторы в прежнем формате через запятую.
    const response = await serverApi.delete(
      `/contacts/bulk/${ids.toString()}`,
      {
        parsed: true
      }
    );

    return response;
  };

  // Публикуем только существующие операции контактов.
  return {
    fetchAllContactsPagination,
    fetchOneContact,
    fetchIncludesContact,
    fetchCreateContact,
    fetchUpdateContact,
    fetchDeleteContact,
    fetchBulkDeleteContacts
  };
};

export default useContactsApi;
