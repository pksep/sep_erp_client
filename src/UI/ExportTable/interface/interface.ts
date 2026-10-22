import { IDataTestidProp } from '@/utils/types/types';

export enum ExportTypesEnum {
  excel = 'excel',
  pdf = 'pdf'
}

export interface IExportTableItems<T extends string | number> {
  label: string;
  /** Общий подзаголовок соседних столбцов; не является выбираемым полем. */
  group?: string;
  field?: T;
  translationKey?: string;
}

export interface IExportTableProps<T extends string | number, ExportElements>
  extends IDataTestidProp {
  columns?: IExportTableItems<T>[];
  elements?: ExportElements[];
  checkColumns?: Set<T>;
  /** Ключ самостоятельной панели; обёртка Excel управляет своим сохранением сама. */
  selectionKey?: string;
  translationPrefix?: string;
  type?: ExportTypesEnum;
  showDescription?: boolean;
  /** Allows clicking a matching heading in the surrounding table while this panel is open. */
  interactiveHeaders?: boolean;
  /** Штатная панель модального окна: переносит те же кнопки наружу в обычном размере. */
  buttonsContainer?: HTMLElement | null;
  onUnmountPrint?: () => void;
}

export interface IExportTableEmits {
  (e: 'unmount-select', item: Set<string | number>): void;
  (e: 'unmount-print'): void;
  (e: 'unmount-cancel'): void;
}
