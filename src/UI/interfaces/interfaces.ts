import { ListItem } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IBasePaginationTableProps extends IDataTestidProp {
  type: string;
  width?: string;
  itemsLength?: number;
  isShowResponsibleFilter?: boolean;
  totalItemsCount?: number;
  withOperationsItemsCount?: number;
  listCbed?: ListItem[];
  listDetal?: ListItem[];
}

export interface ICheckboxProps extends IDataTestidProp {
  defaultValue?: boolean;
  item?: any;
}

export interface IDatePicterProps extends IDataTestidProp {
  // Задается только 1 раз,
  // Формат DD.MM.YYYY
  dateStart?: string;
  noFormat?: boolean;
  isDisabled?: boolean;
}

export interface IDatePicterRangeProps extends IDataTestidProp {
  set_ranges?: {
    end: Date;
    start: Date;
  } | null;
  fromTodayTime?: boolean;
}

export interface IDragDropFileProps extends IDataTestidProp {
  typeGetFile?: string;
  is_one?: boolean;
}

export interface IDynamicComponentTableProps extends IDataTestidProp {
  items?: any[];
  type: string;
  title: string;
  width?: string;
  attention?: boolean;
  hide_filter_responsibil?: boolean;
}

export interface ILoaderProps extends IDataTestidProp {
  description?: string;
}

export interface IMiniNavigationProps extends IDataTestidProp {
  defaultIndex?: number;
  arrData?: any[];
  pos?: 'x' | 'y';
  default_item?: boolean;
}

export interface IModalDescriptionProps extends IDataTestidProp {
  parametrs?: string;
}

export interface IModalPromptMiniProps extends IDataTestidProp {
  text: string;
}

export interface IPaginationProps extends IDataTestidProp {
  len?: number;
}

export interface IPaginationTableProps extends IDataTestidProp {
  showSearch?: boolean;
  items?: any[];
  type?: string;
  title?: string;
  width?: number;
  attention?: boolean;
  isTypeTable?: boolean;
  isMainTable?: boolean;
  hide_filter_responsibil?: boolean;
  count?: number;
  instans?: number;
  subTypeId?: number | null;
  typeId?: number | null;
}

export interface IQuickFilterProps extends IDataTestidProp {
  hide_filter_responsibil?: boolean;
}

export interface ISearchProps extends IDataTestidProp {
  placeholder?: string;
  search_data?: string;
}

export interface ISelectObjectProps extends IDataTestidProp {
  selectIsMany?: boolean;
  isShowDetal?: boolean;
}
