import type { IFile } from '@/stores/interfaces/files';
import type { ModelDocuments } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IAssignProps extends IDataTestidProp {
  modelValue: ModelDocuments;
}

export interface IMediaSliderProps extends IDataTestidProp {
  data: any[];
  width?: string;
  static?: boolean;
  width_main?: string;
}

export interface IMiniTableProps extends IDataTestidProp {
  arrFileGet?: any[];
}

export interface IModalAddFileProps extends IDataTestidProp {
  parametrs: any;
}

export interface IModalAddFileEmit {
  (e: 'unmount', params: IFile[]): void;
  (e: 'unmount-close'): void;
}

export interface IModalBaseFilesProps extends IDataTestidProp {
  fileArrModal: IFile[];
}

export interface IModalOpenFileProps extends IDataTestidProp {
  parametrs: any;
  editable?: boolean;
}

export interface INodeTableProps extends IDataTestidProp {
  file: any;
}

export interface ITableDocumentProps extends IDataTestidProp {
  documents: ModelDocuments[];
  enableChange?: boolean;
  title?: string;
  changeSlide?: (id: number) => void;
  showAll?: boolean;
  searchData?: string;
}

export interface IPropsFileWindow extends IDataTestidProp {
  inModal?: boolean;
  selectedDocuments?: ModelDocuments[];
}
