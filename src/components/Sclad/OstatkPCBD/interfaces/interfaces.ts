import { ITableLoadProps } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ActionEntityTypes,
  ParentTypeEnum,
  ParentTypeFilter
} from '@pksep/zod-shared';

export interface IOstatkiPCBDTableProps
  extends IDataTestidProp,
    ITableLoadProps {
  searchString?: string;
  type?: ActionEntityTypes;
  items?: any[];
  itemsCount?: number;
  isShowInKit?: boolean;
  title?: string;
  keySearchText?: string;
  listDetalIdsProps?: number[];
  relativeData?: {
    parentType: ParentTypeEnum | null;
    parentId: number | null;
  };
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
  (e: 'unmount-search', value: string): void;
  (
    e: 'paginationFetch',
    value: {
      page: number;
      searchString: string;
      relativeData?: ParentTypeFilter;
    }
  ): Promise<void>;
}
