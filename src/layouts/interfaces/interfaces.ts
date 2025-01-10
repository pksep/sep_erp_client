import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';

export interface ICreatorProps {
  title: string;
  is: ActionObjectTypes;
  state?: any;
  action: ActionsEnum;
  store: string;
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
