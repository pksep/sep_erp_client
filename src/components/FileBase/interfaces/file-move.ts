import type { IDataTestidProp } from '@/utils/types/types';
import type { IFileFolder } from './file-folder';
import type { IFileImageCardFile } from './file-image-card';

export interface IFileMoveProps extends IDataTestidProp {
  file: IFileImageCardFile;
  moveFile: (folder: IFileFolder, documentId: number) => Promise<boolean>;
}

export interface IFileMoveEmit {
  (event: 'close'): void;
}
