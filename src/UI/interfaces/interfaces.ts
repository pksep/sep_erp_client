import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { IDataTestidProp } from '@/utils/types/types';
import {
  ActionEntityTypes,
  EnumCompanyType,
  ModelComment,
  ModelDocuments,
  ModuleIncludeForDocumentEnum,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import { IComment } from '@/components/Sclad/Complect/interfaces/interfaces';
import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';
import { VNodeChild } from 'vue';

type listItem = {
  id: number;
  name: string;
  designation: string;
  quantity: number;
  units: number;
};

export interface IYModal extends IDataTestidProp {
  open?: boolean;
  width?: string;
  height?: string;
  animateType?: string;
  position?: 'center' | 'right';
  isError?: boolean;
  onUnmountSupport?: () => void;
  isResetFocus?: boolean;
  displayCloseBtn?: boolean;
}

export interface IYModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-unmounted'): void;
  (e: 'unmount-end-animation'): void;
}

export interface ITableProps {
  searchValue?: string;
  isErrorFetch?: boolean;
}

export interface ITableSelectProps<T extends string | number = string> {
  selectedColumns?: Set<T>;
}

export interface ITableSortProps<T extends string | number = string> {
  sortArr?: T[];
}

export interface ITableHeaderRenderData<T extends string | number = string> {
  key: T;
  selected: boolean;
}

export interface ITableSortItem<T extends string | number = string> {
  key: T;
  headerLabel: (data: any) => VNodeChild;
  width?: number;
  render: (data?: any) => VNodeChild;
  dataTestId?: string;
  dataTourId?: string;
}

export interface ITableLoadProps {
  isLoading?: boolean;
  isPaginating?: boolean;
}

export interface IModalActionEmit {
  (e: 'unmount-print'): void;
  (e: 'unmount-save'): void;
}

export interface ITableEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-paginate', isCanPaginate: boolean): void;
}

export interface ITableRefreshEmit {
  (e: 'unmount-refresh'): void;
}

export interface ITableSortEmit<
  T extends string | number = ProductionPlanSortField
> {
  (e: 'unmount-sort', list: ITableSortThItem<T>[]): void;
}

export interface ITableSelectEmit {
  (e: 'unmount-select', ids: number[]): void;
}

export interface ITableItemSelected {
  isSelected: boolean;
}

export interface ITableItemPopoverOption {
  permission?: TPermissionPolicy & Readonly<{ reason?: string }>;
  value: string;
  function: () => void;
  style?: Record<string, string>;
  disabled?: boolean;
  disabledReason?: string;
}

export interface ITableItemPopover {
  popover: ITableItemPopoverOption[];
}

export interface ITableItemState
  extends IAttentionState,
    IDiscontinuedState,
    IStorageState {
  isLink?: boolean;
}

export interface ITableSortThItem<
  T extends string | number = ProductionPlanSortField
> {
  sortField: T;
  sortDesc: boolean | undefined;
}

export interface ITableSortThItemWithNumber<
  T extends string | number = ProductionPlanSortField
> extends ITableSortThItem<T> {
  number: number;
}

export interface IAttentionState {
  attention?: boolean;
  description?: string;
}

export interface IDiscontinuedState {
  isDiscontinued?: boolean;
  discontinued?: boolean;
}

export interface IStorageState {
  isOrderedByStockOrder?: boolean;
}

export interface IModalConfirm extends IYModal {
  confirmLabel?: string;
  cancelLabel?: string;
  /** Обычные кнопки medium/outline; прежние потребители сохраняют компактный вид. */
  standardButtons?: boolean;
  autofocus?: {
    confirm?: boolean;
    cancel?: boolean;
  };
}

export interface IBasePaginationTableProps extends IDataTestidProp {
  type: string;
  width?: string;
  itemsLength?: number;
  isShowResponsibleFilter?: boolean;
  totalItemsCount?: number;
  withOperationsItemsCount?: number;
  listCbed?: listItem[];
  listDetal?: listItem[];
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

export interface IDropZoneProps {
  dropPosition?: 'full' | 'left' | 'right';
  dropTitle?: string;
}

/** Формат события загрузки, поддерживаемый текущей и новой версиями компонентов. */
export interface IFileDropEventPayload {
  files: File[] | FileList | null;
  onlyMedia?: boolean;
}

/** Допустимые варианты данных при выборе или перетаскивании файлов. */
export type FileDropPayload = File[] | FileList | IFileDropEventPayload | null;

/** Результат общего загрузчика с серверной принадлежностью файлов папке. */
export interface IFileUploadResult {
  files?: (ModelDocuments & { folder_id?: number | null })[] | null;
  message?: string;
  type?: string;
}

export interface IFileLoaderProps extends IDropZoneProps, IDataTestidProp {
  /** Папка запоминается при открытии формы добавления документов. */
  folderId?: number;
  attachmentEntityType?: ModuleIncludeForDocumentEnum;
  uploadPermission?: TPermissionPolicy;
  typeGetFile?: string;
  singleFileMode?: boolean;
  title?: string;

  type?: 'primary' | 'secondary';
}

export interface IDynamicComponentTableProps extends IDataTestidProp {
  items?: any[];
  type?: string;
  title: string;
  tourIdPrefix?: string;
  width?: string;
  attention?: boolean;
  hide_filter_responsibil?: boolean;
  selectedItemId?: number;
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

export interface IModalDescriptionProps extends IDataTestidProp, IYModal {
  parametrs?: string;
}

export interface IModalDescriptionEmit extends IYModalEmit {
  (e: 'unmount-change-first-comment', comment: ModelComment | null): void;
}

export interface IModalPromptMiniProps extends IDataTestidProp {
  text: string;
}

export interface IPaginationProps extends IDataTestidProp {
  len?: number;
}

export interface IPaginationTableProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  searchString?: string;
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
  dataTourId?: string;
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

export interface IFilterProps extends IDataTestidProp {
  disableSortByOwn?: boolean;
  /** Временно скрывает кнопку без изменения параметров фильтрации. */
  hideSortByOwn?: boolean;
  label?: string;
  addFilterByDiscontinued?: boolean;
  isVisibleInboundSupplier?: boolean;
  initialFilterParams?: {
    isSortedByAttention?: boolean;
    isSortedByDate?: boolean;
    isSortedByOwn?: boolean;
    isDiscontinued?: boolean;
  };
}

export interface IPushNotificationProps {
  isNotApp?: boolean;
}

export interface IFilterOrders extends IDataTestidProp {
  type?: EnumCompanyType[];
  label?: string;
}

export interface ISelectFromTableProps extends IDataTestidProp {
  title: string;
  type: PaginationTableTypes;
  parentId: number;
  rootParentId: number;
  defaultSelected?: any;
  tourIdPrefix?: string;
}

export interface IFilterTypeProps {
  label?: string;
  title?: string;
  placeholder?: string;
  is: string;
  selectedValues?: string[];
  maxShowCount?: number;
  showClearButton?: boolean;
}

export interface IFilterSelectProps extends IDataTestidProp {
  title: string;
  selectedLabel: string | null;
  isOpenModal?: boolean;
  defaultValue?: string;
}

export interface IAccordionButton extends IDataTestidProp {
  isOpen: boolean;
  type?: 'default' | 'white';
}

export interface IGetCommentsProps extends IDataTestidProp {
  entityId: number;
  entityType: ActionEntityTypes;
}

export interface ICommentItemView extends IComment, IGetCommentsProps {}

export interface IModalCommentsProps
  extends Partial<ICommentItemView>,
    IYModal {}
