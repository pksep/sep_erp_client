import type { IDataTestidProp } from '@/utils/types/types';

export type TFileAddAction = 'upload' | 'createFolder';

export interface IFileAddActionsEmit {
  (event: TFileAddAction): void;
}

export interface IFileFolderCreateEmit {
  (event: 'close'): void;
  (event: 'created'): void;
}

export interface IFileAddActionsProps extends IDataTestidProp {
  canCreateFolder?: boolean;
}

export interface IFileFolderCreateProps extends IDataTestidProp {
  parentId?: number;
}
