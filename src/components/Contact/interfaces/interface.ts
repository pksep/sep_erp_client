export interface IModalContact {
  id?: number;
}

export interface IRequisiteTable {
  editable?: boolean;
  requiredCountRequisites?: number;
}

export interface IAttachFileComponent {
  editable?: boolean;
}

export interface IAttachContactComponent {
  editable?: boolean;
}

export interface ISelectAttachmentComponent {
  editable?: boolean;
}

export interface ISelectContactTableProps {
  selectedContacts: any[];
}
