export type TExpectedFileType = 'img' | 'pdf' | 'movi' | 'doc';

export interface IUseFile {
  downloadFile: (filePath: string, name?: string) => Promise<void>;
  getFileSize: (filePath: string) => Promise<number | null>;
  getImageBlob: (filePath: string, version?: string) => Promise<Blob | null>;
  getCachedFileUrl: (
    url: string,
    expectedType?: TExpectedFileType
  ) => string | null;
  getLoadFile: (
    url: string,
    expectedType?: TExpectedFileType
  ) => Promise<string | null>;
}
