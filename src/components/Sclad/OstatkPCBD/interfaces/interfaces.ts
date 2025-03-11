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
}
