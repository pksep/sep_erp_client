import { TChangeStyleProperties } from '@/utils/changeStyleProperties/interface';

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
