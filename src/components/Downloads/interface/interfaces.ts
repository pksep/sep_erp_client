import type { ExcelExportHistoryEntry } from '@pksep/zod-shared';

export interface DownloadFileCardProps {
  entry: ExcelExportHistoryEntry;
}

export interface DownloadDayGroup {
  key: string;
  label: string;
  entries: ExcelExportHistoryEntry[];
}

export interface DownloadFileIconProps {
  isMeSender: boolean;
  dataTestid?: string;
  isLoaded?: boolean;
  percent?: number | null;
  backgroundColor?: string;
  icon?: 'file' | 'download';
}
