export type TExpectedFileType = 'img' | 'pdf' | 'movi' | 'doc';

export interface IUseFile {
  downloadFile: (filePath: string, name?: string) => Promise<void>;
  getCachedFileUrl: (
    url: string,
    expectedType?: TExpectedFileType
  ) => string | null;
  getLoadFile: (
    url: string,
    expectedType?: TExpectedFileType
  ) => Promise<string | null>;
}
