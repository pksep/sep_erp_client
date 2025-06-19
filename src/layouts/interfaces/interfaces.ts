import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface ICreatorProps extends IDataTestidProp {
  title: string;
  is: ActionEntityTypes;
  action: ActionsEnum;
  store?: any;
  style?: any;
}

export interface IListType {
  id: number;
  name: string;
  units: number;
  designation: string;
  quantity: number;
  discontinued: boolean;
}

export interface IBaseModalProps extends IDataTestidProp {
  openModal?: boolean;
  list?: IListType[];
  getOne?: boolean;
  isDisabled?: boolean;
  isDisabledAdd?: boolean;
  relativeCbedId?: number;
  boxFields?: string[];
  title: string;
  isDesignationPossibleToEdit?: boolean;
}
