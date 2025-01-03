export interface ICharacteristicTableProps {
  title: string;
  modelValue?: any[];
}

export interface IButtonSaveAndCancelProps {
  exitPath: string;
}

interface IModalHistoryActionName {
  key: string;
  value: string;
}

export interface IModalHistoryActionProps {
  type: string;
  objectId: number;
  name: string | Array<IModalHistoryActionName>;
}
