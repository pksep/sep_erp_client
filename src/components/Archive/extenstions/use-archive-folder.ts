import { reactive } from 'vue';

import type { TableHeaderItem } from '@/utils/types/types';
import type {
  TableBodyItem,
  ITable
} from '@/components/Archive/interfaces/interfaces';

interface IArchiveTableState extends ITable {
  open: boolean;
  parameter: number | null;
}

export const useArchiveTable = <T>(data: {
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
    header: []
  });

  const body: TableBodyItem[] = data.body.map(item => {
    const bodyItem: TableBodyItem = {};

    const headers = [...data.header, { label: 'id' }];
    headers.forEach(header => {
      const value = item[header.label];

      bodyItem[header.label] = value;
    });

    return bodyItem;
  });

  state.body = body;
  state.header = data.header;

  const openModal = (id: number): void => {
    state.open = true;
    state.parameter = id;
    console.log('get-a-parameter', id);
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
