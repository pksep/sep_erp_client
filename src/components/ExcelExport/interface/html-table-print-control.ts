import type { HtmlPrintColumns } from '@/utils/print/interface/html-table-columns';

export interface HtmlTablePrintControlProps {
  /** У каждой таблицы и её вида отдельное сохранение выбора. */
  selectionKey: string;
  printTarget: string;
  printAction: (columns: ReadonlySet<string>) => void | Promise<void>;
  columnDefinitions?: HtmlPrintColumns;
  /** HTML сопоставляется по ключам заголовков; JSON-отчёт принимает ключи напрямую. */
  selectionMode?: 'html' | 'fields';
  sidePanelTarget?: string;
  sidePanelContainer?: string;
  disabled?: boolean;
  rightModal?: boolean;
  buttonSize?: 'small' | 'medium';
  dataTestid?: string;
  buttonLabel?: string;
}
