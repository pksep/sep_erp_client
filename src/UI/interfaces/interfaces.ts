import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';

type listItem = {
  id: number;
  name: string;
  designation: string;
  quantity: number;
  units: number;
};

export interface IYModal {
  open?: boolean;
  width?: string;
  height?: string;
}

export interface IModalConfirm extends IYModal {
  confirmLabel?: string;
  cancelLabel?: string;
}

export interface IBasePaginationTableProps {
  type: string;
  width?: string;
  itemsLength?: number;
  isShowResponsibleFilter?: boolean;
  totalItemsCount?: number;
  withOperationsItemsCount?: number;
  listCbed?: listItem[];
  listDetal?: listItem[];
}

export interface ICheckboxProps {
  defaultValue?: boolean;
  item?: any;
}

export interface IDatePicterProps {
  // Задается только 1 раз,
  // Формат DD.MM.YYYY
  dateStart?: string;
  noFormat?: boolean;
}

export interface IDatePicterRangeProps {
  set_ranges?: {
    end: Date;
    start: Date;
  } | null;
  fromTodayTime?: boolean;
}

export interface IDragDropFileProps {
  typeGetFile?: string;
  singleFileMode?: boolean;
  title?: string;
}

export interface IDynamicComponentTableProps {
  items?: any[];
  type?: string;
  title: string;
  width?: string;
  attention?: boolean;
  hide_filter_responsibil?: boolean;
  selectedItemId?: number;
}

export interface ILoaderProps {
  description?: string;
}

export interface IMiniNavigationProps {
  defaultIndex?: number;
  arrData?: any[];
  pos?: 'x' | 'y';
  default_item?: boolean;
}

export interface IModalDescriptionProps {
  parametrs?: string;
  openModal: boolean;
}

export interface IModalPromptMiniProps {
  text: string;
}

export interface IPaginationProps {
  len?: number;
}

export interface IPaginationTableProps {
  showSearch?: boolean;
  items?: any[];
  type?: string;
  title?: string;
  width?: number;
  height?: number;
  attention?: boolean;
  isTypeTable?: boolean;
  isMainTable?: boolean;
  hide_filter_responsibil?: boolean;
  count?: number;
  instans?: number;
  subTypeId?: number | null;
  typeId?: number | null;
  itemId?: number | null;
  filterParams?: IFilterBaseDetal;
}

export interface IQuickFilterProps {
  hide_filter_responsibil?: boolean;
}

export interface ISearchProps {
  placeholder?: string;
  search_data?: string;
}

export interface ISelectObjectProps {
  selectIsMany?: boolean;
  isShowDetal?: boolean;
}

export interface IBanDialogProps {
  dialogOpen: boolean;
  name?: string;
  actionWord?: string;
}

export interface IFilterProps {
  disableSortByOwn?: boolean;
  label?: string;
}

export interface IPushNotificationProps {
  isNotApp?: boolean;
}

export interface IFilterOrders {
  type?: EnumCompanyType[];
  label?: string;
}

export interface ISelectFromTableProps {
  title: string;
  type: PaginationTableTypes;
  parentId: number;
  rootParentId: number;
  defaultSelected?: any;
}

export interface IFilterTypeProps {
  label?: string;
  title?: string;
  placeholder?: string;
  is: string;
  selectedValues?: string[];
  maxShowCount?: number;
}

export interface IFilterSelectProps {
  title: string;
  selectedLabel: string | null;
  isOpenModal?: boolean;
}

export interface IAccordionButton {
  isOpen: boolean;
}
