import { IFile } from '@/stores/interfaces/files';
import { ModelDocuments } from '@sep-erp-server/zod-shared';

export interface IAssignProps {
  itemFiles: {
    id: number;
  };
}

export interface IMediaSliderProps {
  data: any[];
  width?: string;
  static?: boolean;
  width_main?: string;
}

export interface IMiniTableProps {
  arrFileGet?: any[];
}

export interface IModalAddFileProps {
  parametrs: any;
}

export interface IModalAddFileEmit {
  (e: 'unmount', params: FormData): void;
  (e: 'unmount-close'): void;
}

export interface IModalBaseFilesProps {
  fileArrModal: IFile[];
}

export interface IModalOpenFileProps {
  parametrs: any;
  editable?: boolean;
}

export interface INodeTableProps {
  file: any;
}

export interface ITableDocumentProps {
  documents: ModelDocuments[];
  enableChange?: boolean;
  title?: string;
  changeSlide?: (id: number) => void;
  showAll?: boolean;
  searchData?: string;
}
