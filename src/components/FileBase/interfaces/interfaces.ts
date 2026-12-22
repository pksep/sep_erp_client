import type { ModelDocuments } from '@pksep/zod-shared';
import type { ModuleIncludeForDocumentEnum } from '@pksep/zod-shared';
import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';
import type { ClassValue, IDataTestidProp } from '@/utils/types/types';
import { IUniTableEmits, IUniTableProps } from '@/UI/interfaces/uni-table';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import type { TFileDisplayMode } from './file-image-list';

export interface IAssignProps extends IDataTestidProp {
  modelValue: ModelDocuments | null;
  open?: boolean;
}

export interface IAssignEmit {
  (event: 'close', value: false): void;
  (event: 'attached', documentId: number): void;
}

/** Обновление строки сохраняет остальные поля, загруженные списком файлов. */
export interface IFileDocumentUpdate extends Partial<ModelDocuments> {
  has_ties?: boolean;
}

export interface IMediaSliderProps extends IDataTestidProp {
  data: any[];
  width?: string;
  static?: boolean;
  width_main?: string;
}

export type TMediaSliderExpectedFileType = 'img' | 'pdf';

export interface IMediaSliderPreloadResult {
  type: 'img' | 'movi' | 'doc';
  typename?: string;
}

export interface IMediaSliderPreparedFile {
  id: number;
  path: string;
  type?: string;
  name?: string;
  ava?: boolean;
  createdAt?: string;
}

export interface IMiniTableProps extends IDataTestidProp {
  arrFileGet?: any[];
}

export interface IModalAddFileProps extends IDataTestidProp {
  folderId?: number;
  attachmentEntityType?: ModuleIncludeForDocumentEnum;
  parametrs: any;
  open?: boolean;
  uploadPermission?: TPermissionPolicy;
}

export interface IModalAddFileEmit {
  (e: 'unmount', params: ModelDocuments[]): void;
  (e: 'unmount-close'): void;
}

export interface IModalBaseFilesProps extends IDataTestidProp {
  fileArrModal: ModelDocuments[];
  /** Контекстное разрешение вида files.attachments.product. */
  permissionResource?: string;
}

export interface IModalOpenFileProps extends IDataTestidProp {
  parametrs: any;
  open?: boolean;
  editable?: boolean;
}

export interface IModalOpenFileEmit extends IYModalEmit {
  (e: 'unmount-change', file: ModelDocuments): void;
  (
    e: 'unmount-status',
    data: {
      status?: string;
      message?: string;
      type?: string;
    }
  );
}
export interface INodeTableProps extends IDataTestidProp {
  file: any;
}

export interface ITableDocumentProps extends IDataTestidProp {
  /** Подпись действия открепления для потребителя, который не архивирует файл. */
  detachLabel?: string;
  documents: ModelDocuments[];
  enableChange?: boolean;
  title?: string;
  changeSlide?: (id: number) => void;
  showAll?: boolean;
  searchData?: string;
  /** Контекстное разрешение вида files.attachments.product. */
  permissionResource?: string;
}

export interface IPropsFileWindow extends IDataTestidProp {
  /** Переключает сетку текущей папки и таблицу всей библиотеки. */
  viewMode?: TFileDisplayMode;
  /** Ограничивает сетку содержимым доступной папки. */
  folderId?: number;
  /** Включается только в библиотеке, где есть папки для переноса. */
  canMoveFiles?: boolean;
  /** Блокирует повторные групповые действия до завершения текущего. */
  selectionBusy?: boolean;
  inModal?: boolean;
  selectedDocuments?: ModelDocuments[];
  saveFiltersToQuery?: boolean;
  /** Переносит штатный поиск из таблицы в верхнюю панель фильтров. */
  searchInToolbar?: boolean;
  /** Размещает шапку над колонками страницы, сохраняя её ширину при смене вида. */
  toolbarTarget?: HTMLElement | null;
}

export interface ISelectUniTableEmits extends IUniTableEmits<ModelDocuments> {
  (e: 'unmount-select', val: ModelDocuments[]): void;
}

export interface ISelectUniTableProps
  extends IUniTableProps<ModelDocuments & { styleClass: ClassValue }> {
  inModal?: boolean;
  selectedDocuments?: ModelDocuments[];
}
