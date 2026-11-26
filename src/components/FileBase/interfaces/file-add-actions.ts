import type { IDataTestidProp } from '@/utils/types/types';
import type { IFileFolder } from './file-folder';

export type TFileAddAction = 'upload' | 'createFolder';

export interface IFileAddActionsEmit {
  (event: TFileAddAction): void;
}

export interface IFileFolderCreateEmit {
  (event: 'close'): void;
  (event: 'creating', folder: IFileFolder): void;
  (event: 'created', folder: IFileFolder, temporaryId: number): void;
  (event: 'failed', temporaryId: number): void;
}

export interface IFileAddActionsProps extends IDataTestidProp {
  canCreateFolder?: boolean;
}

export interface IFileFolderCreateProps extends IDataTestidProp {
  parentId?: number;
}
