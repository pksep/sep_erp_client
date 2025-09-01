import {
  ITableItemPopover,
  ITableItemState,
  IYModal
} from '@/UI/interfaces/interfaces';
import { IzdType, SpetificationEntityKeys } from '@sep-erp-server/zod-shared';
import { IDataTestIdProp } from 'sep-yui/dist/common/dataTestidProps';

export interface IDeficitObjectItem extends ITableItemState {
  id: number;
  assemblyId: number;
  type: IzdType;
  name: string;
  image: string;
  designation: string;
  dateUrgency: string;
  dateShipment: string;
  ordered: number;
  completedKits: number;
  requiredKits: number;
}

export interface IDeficitObjectTableProps extends IDataTestIdProp {
  item?: IDeficitObjectItem;
}

export interface IModalDeficitForObjectProps extends IYModal {
  assembleId?: number;
}

export interface IDeficitCompectationItem extends ITableItemState {
  id: number;
  type: SpetificationEntityKeys;
  name: string;
  designation: string;
  ei: string;
  countPerUnit: number;
  demand: number;
  deficitByComplectation: number;
  totalDemand: number;
  totalDeficit: number;
  freeCount: number;
  count: number;
  inKits: number;
  pleace: number;
  status: string;
  orderedOnProduction: number;
  reandess: number;
}

export interface IDeficitComplectationItemWithAction
  extends ITableItemPopover,
    IDeficitCompectationItem {}

export type TDeficitComplectationItemLabel =
  | 'Сборки'
  | 'Детали'
  | 'Покупные детали'
  | 'Материалы';

export interface IDeficitComplectationArrItems<T> {
  label: TDeficitComplectationItemLabel;
  items: T[] | undefined | null;
}
export interface IDeficitCompectationTableProps extends IDataTestIdProp {
  items?: IDeficitComplectationArrItems<IDeficitCompectationItem>[];
}
