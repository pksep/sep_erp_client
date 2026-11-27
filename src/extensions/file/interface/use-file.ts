export type TExpectedFileType = 'img' | 'pdf' | 'movi' | 'doc';

/** Временное владение общим URL: карточка возвращает его после смены файла. */
export interface IFileImageUrlLease {
  url: string;
  release: () => void;
}

/** Бинарные данные и общий URL живут в одном ограниченном кеше. */
export interface IFileImageResource {
  blob: Blob;
  url: string | null;
  users: number;
  cached: boolean;
}

export interface IUseFile {
  downloadFile: (filePath: string, name?: string) => Promise<void>;
  getFileSize: (filePath: string, version?: string) => Promise<number | null>;
  getCachedFileSize: (filePath: string, version?: string) => number | null;
  getImageBlob: (filePath: string, version?: string) => Promise<Blob | null>;
  getCachedImageBlob: (filePath: string, version?: string) => Blob | null;
  acquireImageUrl: (blob: Blob) => IFileImageUrlLease;
  getCachedFileUrl: (
    url: string,
    expectedType?: TExpectedFileType
  ) => string | null;
  getLoadFile: (
    url: string,
    expectedType?: TExpectedFileType
  ) => Promise<string | null>;
}
