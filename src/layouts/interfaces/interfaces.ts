import { EditorsEnum } from './enums/enums';
import { ActionsEnum } from '@/layouts/enums/enums';

export interface ICreatorProps {
  title: string;
  is: EditorsEnum;
  state?: any;
  action: ActionsEnum;
}

export interface IListType {
  id: number;
  name: string;
  units: number;
  designation: string;
  quantity: number;
}

export interface IBaseModalProps {
  openModal?: boolean;
  list?: IListType[];
  isDisabled?: boolean;
  title: string;
}
