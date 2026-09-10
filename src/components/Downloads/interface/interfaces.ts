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
  loading?: boolean;
  percent?: number | null;
}

export interface DownloadProgressProps {
  percent?: number | null;
}
