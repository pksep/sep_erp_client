import { TChangeStyleProperties } from '@/utils/changeStyleProperties/interface';
import type printJS from 'print-js';

export type SafePrintConfiguration = printJS.Configuration & {
  /** Временный выбор для печати; не меняет сохранённую конфигурацию таблицы. */
  columnSelection?: ReadonlySet<string>;
  /** Все строки шапки по селекторам, которые printTableSafely копирует перед таблицей. */
  contextSelectors?: readonly string[];
  /** Печать HTML без скрытого iframe и обхода вычисленных стилей. */
  inCurrentWindow?: boolean;
  onUnsupported?: () => void;
};

export type HtmlPrintConfiguration = Omit<SafePrintConfiguration, 'type'>;

export interface PrintFromHtmlOptions {
  changesStyles?: TPrinterChangesStyles;
  ignoreElements?: string[];
  documentTitle?: string;
  columnSelection?: ReadonlySet<string>;
}

export type TPrinterChangesStyles = Record<
  string,
  TChangeStyleProperties<string>
>;

export interface PrintElementInPageConfiguration {
  printable: HTMLElement;
  style: string;
  documentTitle: string;
  onLoadingEnd?: () => void;
  onPrintDialogClose?: () => void;
  onUnsupported?: () => void;
  onError?: (error: unknown) => void;
}

export interface JsonPrintTableConfiguration<TRow extends object = object> {
  rows: readonly TRow[];
  columns: readonly {
    field: string;
    displayName: string;
    /** Поле содержит имя файла BaseImage, а не текст для печати. */
    image?: boolean;
    /** Формирует содержимое сложной ячейки без преобразования объекта в строку. */
    render?: (item: TRow) => Node;
  }[];
}
