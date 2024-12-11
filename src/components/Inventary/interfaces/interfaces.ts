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
