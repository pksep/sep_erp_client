import type { IDataTestidProp } from '@/utils/types/types';

export interface IFileFolder {
  id: number;
  name: string;
  ban: boolean;
  parent_id: number | null;
  owner_id: number | null;
  files_count: number;
  /** Включает файлы во всей ветке; заполняется детальным запросом папки. */
  total_files_count?: number;
  access_user_ids: number[];
  can_edit: boolean;
}

export interface IFileFolderProps extends IDataTestidProp {
  folder: IFileFolder;
  canReceiveFiles?: boolean;
  /** Перенос самих папок сохраняет отдельные права владельца. */
  canMoveFolders?: boolean;
  isMovingFile?: boolean;
  isCreating?: boolean;
  draggingFolderId?: number | null;
}

export interface IFileFolderListProps extends IDataTestidProp {
  folders: IFileFolder[];
  isLoading?: boolean;
  canReceiveFiles?: boolean;
  canMoveFolders?: boolean;
  movingFolderId?: number | null;
  parentId?: number;
}

export interface IFileFolderNavigationProps extends IDataTestidProp {
  folder: IFileFolder | null;
  ancestors: IFileFolder[];
  isLoading?: boolean;
  dropTarget?: number | null;
}

export interface IFileFolderNavigationEmit {
  (
    event: 'dragOver' | 'drop',
    dragEvent: DragEvent,
    parentId: number | null
  ): void;
  (event: 'dragLeave'): void;
}

export interface IFileFolderEmit {
  (event: 'open' | 'edit' | 'archive', folder: IFileFolder): void;
  (event: 'moveFile', folder: IFileFolder, documentId: number): void;
  (event: 'moveFolder', folder: IFileFolder, sourceId: number): void;
  (event: 'dragFolder', id: number | null): void;
}

export interface IFileFolderEditEmit {
  (event: 'close'): void;
  (event: 'saved', folder: IFileFolder): void;
}

export interface IFileFolderUpdate {
  name: string;
  access_user_ids: number[];
}

export type TFileFolderAction = 'edit' | 'archive';

export interface IFileFolderMoveResult {
  document_id: number;
  folder_id: number | null;
  previous_folder_id: number | null;
}
