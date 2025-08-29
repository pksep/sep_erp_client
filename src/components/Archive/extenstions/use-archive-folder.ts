import { reactive } from 'vue';

import type { TableHeaderItem } from '@/utils/types/types';
import type {
  TableBodyItem,
  ITable
} from '@/components/Archive/interfaces/interfaces';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

interface IArchiveTableState extends ITable {
  open: boolean;
  parameter: number | null;
  count: null | number;
}

export const useArchiveTable = <T>(data: {
  type: ActionEntityTypes;
  header: TableHeaderItem[];
  body: T[];
}): {
  state: IArchiveTableState;
  openModal: (id: number) => void;
  closeModal: () => void;
} => {
  const state = reactive<IArchiveTableState>({
    open: false,
    parameter: null,
    body: [],
    count: null,
    header: []
  });

  const body: TableBodyItem[] = data.body.map(item => {
    const bodyItem: TableBodyItem = {};

    const headers = [...data.header, { label: 'id' }];
    headers.forEach(header => {
      if (item['role'] && header.label === 'roleName') {
        const value = item['role']?.name;
        bodyItem[header.label] = value;
        return bodyItem;
      }
      const value = item[header.label];

      bodyItem[header.label] = value;
    });

    return bodyItem;
  });

  state.body = body;
  state.count = body.length;
  state.header = data.header;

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
    openModal,
    closeModal
  };
};
