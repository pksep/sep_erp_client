export interface IModalAddEditProps {
  chapter: any;
  type: 'edit' | 'create';
}

export interface ModalAddFileProps {
  select_chapter: {
    id: number;
  };
  type_open: 'create' | 'edit';
  links: {
    is_link: boolean;
    name: string;
    id: number;
    link: string;
    description: string;
    documents: any[];
  };
}
