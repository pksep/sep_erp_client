export interface IModalAddEditProps {
  parametrs: {
    type: 'create' | 'edit';
    inventary: 'PODTYPE' | 'TYPE';
    parent: any;
    data: any;
  };
}

export interface IModalBaseInventaryProps {
  get_one?: boolean;
}


export interface IFilter {
  isSortedByAttention: boolean;
  isSortedByDate: boolean;
  isSortedByOwn: boolean;
}

export interface IInventaryProps {
    filterParams: IFilter;
}
