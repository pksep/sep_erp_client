export interface IAssign {
  itemFiles: {
    id: number;
  };
}

export interface IMediaSlider {
  data: any[];
  width: string;
  static: boolean;
  width_main: string;
}

export interface IMiniTable {
  arrFileGet: any[];
}

export interface IModalAddFile {
  typeGetFile: string;
  parametrs: any;
}

export interface IModalBaseFiles {
  fileArrModal: any[];
}

export interface IModalOpenFile {
  parametrs: any;
}

export interface INodeTable {
  file: any;
}

export interface ITableDocument {
  documents: any[];
  title: string;
}

export interface ITables {
  documents: any[];
  search_data: string;
}
