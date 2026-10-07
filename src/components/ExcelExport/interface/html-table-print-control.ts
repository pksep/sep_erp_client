import type { HtmlPrintColumns } from '@/utils/print/interface/html-table-columns';

export interface HtmlTablePrintControlProps {
  printTarget: string;
  printAction: (columns: ReadonlySet<string>) => void | Promise<void>;
  columnDefinitions?: HtmlPrintColumns;
  sidePanelTarget?: string;
  sidePanelContainer?: string;
  disabled?: boolean;
  rightModal?: boolean;
  buttonSize?: 'small' | 'medium';
  dataTestid?: string;
}
