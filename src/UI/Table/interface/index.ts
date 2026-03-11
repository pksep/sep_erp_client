import { IDataTestidProp } from '@/utils/types/types';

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

export interface ITableTdOperationExtensionProps
  extends ITableTdOperationProps {
  id: number | undefined;
  mainTime: number | undefined;
  executionTime?: number | undefined;
  dateExecute?: Date | string | undefined;
  prevDateExecute?: Date | string | undefined;
  startTime?: Date | string | undefined;
  isCorrectDate?: boolean;
  isShowMaterialInfo?: boolean;
  isHasMaterial?: boolean;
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

export interface IValidateTd extends IDataTestidProp {
  // tableName: string;
  // name: string;
  // id: string | number;
  // Проверяемое значение.
  // Используем если вложенный компонент сложный
  value?: string;
  // Проверка на число
  isNumber?: boolean;
  // Проверка числа на то что оно меньше определенного числа
  // Включает в себя проверку на число
  lessThanNumber?: number;
  // Проверка числа на то что оно больше определенного числа
  // Включает в себя проверку на число
  moreThanNumber?: number;
  // Проверка на строку
  isString?: boolean;
  // Проверку на дату формата dd.mm.yyyy // dd.mm.yyyy hh:mm // dd.mm.yyyy hh:mm:ss
  isDate?: boolean;
  // Проверка даты на то, что она меньше определенной даты
  // Включает проверку на дату
  lessThanDate?: Date;
  // Проверка даты на то, что она больше определенной даты
  // Включает проверку на дату
  moreThanDate?: Date;
  // допускаются пустые значения `'' || null || undefined || '-'`
  isAllowEmpty?: boolean;
  // Проверка на то что значение не пустое
  isNotEmpty?: boolean;
}
