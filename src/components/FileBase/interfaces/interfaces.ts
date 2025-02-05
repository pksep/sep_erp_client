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
  typeGetFile: string;
  parametrs: any;
}

export interface IModalBaseFilesProps {
  fileArrModal: any[];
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
