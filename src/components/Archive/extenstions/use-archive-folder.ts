import { reactive } from 'vue';

import type { TableHeaderItem } from '@/utils/types/types';
import type {
  TableBodyItem,
  ITable
} from '@/components/Archive/interfaces/interfaces';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

interface IArchiveTableState extends ITable {
  open: boolean;
  searchString: string;
  parameter: number | null;
  count: null | number;
}
interface IDataType<T> {
  type: ActionEntityTypes;
  header: TableHeaderItem[];
  body: T[];
}

export const useArchiveTable = <T>(): {
  state: IArchiveTableState;
  processTableData: (data: IDataType<T>) => void;
  openModal: (id: number) => void;
  closeModal: () => void;
} => {
  const state = reactive<IArchiveTableState>({
    searchString: '',
    open: false,
    parameter: null,
    body: [],
    count: null,
    header: []
  });

  const processTableData = (data: IDataType<T>): void => {
    const headers = [...data.header, { label: 'id' }];
    const body = data.body.map((item, inx) => {
      const bodyItem: TableBodyItem = {};

      headers.forEach(header => {
        if (header.label === 'roleName') {
          if (item['role'] && item['role'].name !== undefined) {
            bodyItem[header.label] = item['role'].name;
          }
        } else {
          bodyItem[header.label] = item[header.label];
        }
      });

      bodyItem['number'] = inx + 1;

      return bodyItem;
    });

    state.body = body;
    state.count = body.length;
    state.header = [{ label: 'number' }, ...data.header];
  };

  const openModal = (id: number): void => {
    state.open = true;
    state.parameter = id;
  };

  const closeModal = () => {
    state.open = false;
    state.parameter = null;
  };

  return {
    state,
    processTableData,
    openModal,
    closeModal
  };
};
