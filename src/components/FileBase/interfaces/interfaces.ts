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
