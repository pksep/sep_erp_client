import type { IDataTestidProp } from '@/utils/types/types';

export interface IOstatkiPCBDTableProps extends IDataTestidProp {
  type?: string;
  items?: any[];
  itemsCount?: number;
  isShowInKit?: boolean;
  title?: string;
  keySearchText?: string;
  listDetalIdsProps?: number[];
  listCbedIdsProps?: number[];
  entity?: {
    id: number;
    isActive: boolean;
    isPassive?: boolean;
  };
}

export interface IOstatkiPCBDTableEmits {
  (e: 'dblclickItem', value: number): void;
  (e: 'clickItem', value: any): void;
  (e: 'clearItemData'): void;
  (
    e: 'paginationFetch',
    value: {
      page: number;
      searchString: string;
      listCbedIds: Array<any>;
      listDetalIds: Array<any>;
    }
  ): Promise<void>;
}
