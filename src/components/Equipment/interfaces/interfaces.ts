export interface IModalAddEditEquipmentProps {
  parametrs: {
    type: 'create' | 'edit';
    parent: any;
    equipment: 'TYPE' | 'PODTYPE';
    data: any;
  };
}

export interface IModalBaseEquipmentProps {
  listEquipment?: any[];
  get_one: boolean;
}

export interface IModalInformationProps {
  id?: number;
}
