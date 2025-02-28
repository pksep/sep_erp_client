import type { IDataTestidProp } from '@/utils/types/types';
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

export interface IModalAddFileProps extends IDataTestidProp {
  typeGetFile: string;
  parametrs: any;
}

export interface IModalBaseFilesProps extends IDataTestidProp {
  fileArrModal: any[];
}

export interface IModalOpenFileProps extends IDataTestidProp {
  parametrs: any;
  dataTestid?: string;
}

export interface INodeTableProps {
  file: any;
}

export interface ITableDocumentProps {
  documents: any[];
  title: string;
}

export interface ITablesProps {
  documents: any[];
  search_data?: string;
}
