import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export interface ICreatorProps {
  title: string;
  is: ActionEntityTypes;
  action: ActionsEnum;
  store: any;
  style?: any;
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
  getOne?: boolean;
  isDisabled?: boolean;
  title: string;
  isDesignationPossibleToEdit?: boolean;
}
