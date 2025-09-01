import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes, UnitsEnum } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { RouteRecordName } from 'vue-router';

export interface ICreatorProps extends IDataTestidProp {
  title: string;
  is: ActionEntityTypes;
  action: ActionsEnum;
  store?: any;
  style?: any;
  routeName?: RouteRecordName;
}

export interface IListType {
  id: number;
  name: string;
  units: number;
  availableUnits?: UnitsEnum[];
  designation: string;
  quantity: number;
  discontinued: boolean;
  characteristics?: any | null;
}

export interface IBaseModalProps extends IDataTestidProp {
  openModal?: boolean;
  enableDataCheck?: boolean;
  list?: IListType[];
  getOne?: boolean;
  isDisabled?: boolean;
  isDisabledAdd?: boolean | null;
  relativeCbedId?: number;
  boxFields?: string[];
  title: string;
  isDesignationPossibleToEdit?: boolean;
}
