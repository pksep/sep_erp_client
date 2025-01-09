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
}

export interface INodeTableProps {
  file: any;
}

export interface ITableDocumentProps {
  documents: any[];
  enableDelete?: boolean;
  title?: string;
  changeSlide?: (id: number) => void;
  showAll?: boolean;
}

export interface ITablesProps {
  documents: any[];
  searchData?: string;
}
