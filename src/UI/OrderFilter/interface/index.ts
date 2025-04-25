export interface IOrderFilterTableItem {
  id: number;
  name: string;
  urgentDate: string | Date;
  planeDate: string | Date;
  productName?: string;
  buyerName?: string;
}

export interface IOrderFilterTableItemWithSelect extends IOrderFilterTableItem {
  selected: boolean;
}
export interface IOrderFilterTableProps {
  items: IOrderFilterTableItem[];
  selectedIds?: number[];
  isShowVerticalScroll?: boolean;
}

export interface IOrderFilterTableEmit {
  (e: 'unmount-select', ids: number[] | null): void;
  (e: 'unmount-search', search: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
}

export interface IOrderFilterTableRowProps {
  item: IOrderFilterTableItemWithSelect;
}

export interface IOrderFilterTableRowEmit {
  (
    e: 'unmount-select',
    item: IOrderFilterTableItemWithSelect,
    isSelected: boolean
  ): void;
}

export interface IOrderFilterTooltipProps {
  product?: string;
  buyer?: string;
}

export interface IOrderFilterTooltipState {
  isShow: boolean;
  isMouseEnter: boolean;
  timeout: ReturnType<typeof setTimeout> | null;
  element: HTMLElement | null;
}

export interface IUseOrderShipments {
  isLight?: boolean;
  scrollSelector?: string;
}

export interface IOrderFilterSettingsProps {
  isShowVerticalScroll?: boolean;
}

export interface IOrderFilterSettingsEmit {
  (e: 'unmount-select', ids: number[]): void;
}

export interface IOrderFilterProps {
  isShowVerticalScroll?: boolean;
}

export interface IOrderFilterEmit {
  (e: 'unmount-select', ids: number[]): void;
}
