import { ITableItemState } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

/** Редактируемая дата в таблице с необязательным выбором времени. */
export interface IPlannedDateLinkProps extends IDataTestidProp {
  date: Date | null | string;
  isSelectTime?: boolean;
}

export interface ITableProgressCellProps extends IDataTestidProp {
  percent: number;
}

export interface ITableUserCellProps extends IDataTestidProp {
  login: string | undefined | null;
}

export interface ITableUserCellEmit {
  (e: 'unmount-choose'): void;
  (e: 'unmount-click-label'): void;
  (e: 'unmount-reset'): void;
}

export interface ITableTdOperationProps extends IDataTestidProp {
  count: number | undefined;
  finishedCount: number | undefined;
}

/** Просрочки конкретной операции в минутах, рассчитанные сервером. */
export interface ITableOperationDelays {
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  productionDelay?: number | null;
}

export interface ITableOperationDelayItem {
  field: keyof ITableOperationDelays;
  label: string;
  shortLabel: string;
  value?: number | null;
}

export interface ITableTdOperationExtensionProps
  extends ITableTdOperationProps {
  id: number | undefined;
  mainTime: number | undefined;
  executionTime?: number | undefined;
  dateExecute?: Date | string | null | undefined;
  prevDateExecute?: Date | string | null | undefined;
  startTime?: Date | string | null | undefined;
  nextStartTime?: Date | string | null;
  isCorrectDate?: boolean;
  isShowMaterialInfo?: boolean;
  isHasMaterial?: boolean;
  positionTooltip?: string;
  operationDelays?: ITableOperationDelays | null;
  /** Формат длительностей и просрочек в ячейке операции. */
  hoursMinutesFormat?: boolean;
}

export interface ITableTdOperationEmit {
  (e: 'unmount-click', id: number): void;
}

export interface ITableListItem<T = number> {
  id: T;
  name: string;
}

export interface ITableListProps<T = number> {
  items: ITableListItem<T>[];
}
export interface ITableListEmit<T = number> {
  (e: 'unmount-delete', id: T): void;
}

export interface ITableSettingsProps<T extends string | number, ExportElements>
  extends IDataTestidProp {
  columns?: ITableSettingsItems<T>[];
  elements?: ExportElements[];
  checkColumns?: Set<T>;
  disabledAction?: boolean;
}

export interface ITableSettingsItems<T extends string | number> {
  label: string;
  field?: T;
  position: number;
  rowspan?: number;
  disabled?: boolean;
}

export interface ITableSettingsEmits<T extends string | number> {
  (e: 'unmount-select', item: Set<T>): void;
  (e: 'unmount-save', item: ITableSettingsItems<T>[]): void;
  (e: 'unmount-cancel'): void;
}

export interface ITableThSortEmits {
  (e: 'unmount-change', value: boolean | undefined): void;
}

export interface ITableThSortProps extends IDataTestidProp {
  disabled?: boolean | undefined;
  interactiveHeader?: boolean;
}

export interface ITableOrderCountObject {
  stockOrderCount: number;
  productionTaskOrderCount: number;
  shipmentOrderCount: number;
}

export interface ITableNameCellProps extends ITableItemState, IDataTestidProp {
  operations?: number;
  /** Показывает встроенную иконку операций, даже если их число не загружено. */
  isShowOperations?: boolean;
  readness?: number | string;
  isShowReadness?: boolean;
  operationsTooltip?: string;
  storageTooltip?: string;
  readnessTooltip?: string;
  footerDataTestid?: string;
}

export interface ITableNameCellEmit {
  (e: 'unmount-click-operation'): void;
}

export interface ITableNameFooterStatusProps extends IDataTestidProp {
  operations?: number;
  /** Показывает встроенную иконку операций, даже если их число не загружено. */
  isShowOperations?: boolean;
  readness?: number | string;
  isOrderedByStockOrder?: boolean;
  isShowReadness?: boolean;
  operationsTooltip?: string;
  storageTooltip?: string;
  readnessTooltip?: string;
}

export interface ITableNameFooterStatusEmit {
  (e: 'unmount-click-operation'): void;
}
