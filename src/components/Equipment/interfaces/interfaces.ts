export interface IModalAddEditEquipment {
  parametrs: {
    type: 'create' | 'edit';
    parent: any;
    equipment: 'TYPE' | 'PODTYPE';
    data: any;
  };
}

export interface IModalBaseEquipment {
  listEquipment: any[];
  get_one: boolean;
}

export interface IModalInformation {
  id: number;
}
