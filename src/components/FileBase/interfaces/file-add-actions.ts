import type { IDataTestidProp } from '@/utils/types/types';

export type TFileAddAction = 'upload' | 'createFolder';

export interface IFileAddActionsEmit {
  (event: TFileAddAction): void;
}

export interface IFileFolderCreateEmit {
  (event: 'close'): void;
}

export type IFileAddActionsProps = IDataTestidProp;
