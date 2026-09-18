import { reactive } from 'vue';

import type { TableHeaderItem } from '@/utils/types/types';
import type {
  TableBodyItem,
  ITable
} from '@/components/Archive/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';

interface IArchiveTableState extends ITable {
  open: boolean;
  searchString: string;
  parameter: number | null;
  selectedId: number | null;
  count: null | number;
}

interface IDataType<T> {
  type: ActionEntityTypes;
  header: TableHeaderItem[];
  body: T[];
}

/**
 * Создаёт локальное состояние и обработчики таблицы архива.
 * @param options начальные настройки фильтров таблицы
 */
export const useArchiveTable = <T>(options?: {
  filters?: {
    searchString?: string;
  };
}): {
  state: IArchiveTableState;
  processTableData: (data: IDataType<T>) => void;
  openModal: <T extends { id: number }>(id?: T) => void;
  closeModal: () => void;
} => {
  const state = reactive<IArchiveTableState>({
    searchString: options?.filters?.searchString || '',
    open: false,
    parameter: null,
    selectedId: null,
    body: [],
    count: null,
    header: []
  });

  /**
   * Преобразует архивные сущности в плоские строки локальной таблицы.
   * @param data данные текущего типа архива
   */
  const processTableData = (data: IDataType<T>): void => {
    // Без заголовков невозможно построить строки таблицы.
    if (!data?.header) return;

    // Id добавляется в строки для открытия карточек и выделения выбранной записи.
    const headers = [...data.header, { label: 'id' }];

    // Каждую сущность приводим к набору значений по отображаемым колонкам.
    const body = data.body.map((item, inx) => {
      const bodyItem: TableBodyItem = {};

      // Заполняем ячейки с учётом особых связей у пользователей, документов и справочников.
      headers.forEach(header => {
        switch (header.label) {
          case 'roleName':
            bodyItem[header.label] = item['role'].name;
            break;
          case 'updatedAt':
            bodyItem[header.label] = getLocalDateAndTime(item['updatedAt']);
            break;
          case 'type':
            if (data.type === ActionEntityTypes.instrument) {
              bodyItem[header.label] = item['instrumentType']?.name ?? '';
            } else if (data.type === ActionEntityTypes.material) {
              bodyItem[header.label] = item['typeMaterial']?.name ?? '';
            } else {
              bodyItem[header.label] = item[header.label];
            }
            break;
          default:
            bodyItem[header.label] = item[header.label];
            break;
        }
      });

      if (Array.isArray(item['aliases'])) {
        bodyItem['aliases'] = item['aliases'];
      }

      // Номер строки нужен только для отображения в первой колонке.
      bodyItem['number'] = inx + 1;

      return bodyItem;
    });

    // Обновляем локальную таблицу одним готовым набором данных.
    state.body = body;
    state.count = body.length;
    state.header = [{ label: 'number' }, ...data.header];
  };

  /**
   * Открывает модальное окно карточки архивной сущности.
   * @param item строка таблицы с идентификатором сущности
   */
  const openModal = <T extends { id: number }>(item: T): void => {
    // Id хранится отдельно, потому что разные модалки принимают его одинаковым prop.
    state.parameter = item?.id;

    // Флаг отображает выбранную модалку через Teleport.
    state.open = true;
  };

  /**
   * Закрывает модальное окно и очищает выбранный идентификатор.
   */
  const closeModal = (): void => {
    // Закрываем текущее модальное окно.
    state.open = false;

    // Очищаем id, чтобы следующая модалка открывалась с новым значением.
    state.parameter = null;
  };

  return {
    state,
    processTableData,
    openModal,
    closeModal
  };
};
