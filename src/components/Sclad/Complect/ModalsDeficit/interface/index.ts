import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import {
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState,
  IYModal
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  ActionEntityTypes,
  IzdType,
  SpetificationEntityKeys
} from '@sep-erp-server/zod-shared';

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

export interface IDeficitObjectTableProps extends IDataTestidProp {
  item?: IDeficitObjectItem;
}

export interface IModalDeficitForObjectProps extends IYModal {
  assembleId?: number;
}

export type TDeficitComplectationStatus = 'green' | 'red';

export interface IDeficitCompectationItem extends ITableItemState {
  id: number;
  assembleId?: number;
  metalloworkingId?: number;
  type: SpetificationEntityKeys;
  entityType:
    | ActionEntityTypes.cbed
    | ActionEntityTypes.material
    | ActionEntityTypes.detal;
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
  statusType: TDeficitComplectationStatus;
  orderedOnProduction: number;
  reandess: number;
}

export interface IDeficitComplectationItemWithAction
  extends ITableItemPopover,
    ITableItemSelected,
    IDeficitCompectationItem {}

export interface IDeficitComplectationArrItems<T> {
  label: DeficitComplectationEnum;
  items: T[] | undefined | null;
}
export interface IDeficitCompectationTableProps extends IDataTestidProp {
  items: IDeficitComplectationArrItems<IDeficitCompectationItem>[] | undefined;
  isFull?: boolean;
  isSelect?: boolean;
}

export interface IDeficitComplectationTableEmit {
  (e: 'unmount-select', items: IDeficitComplectationArrItems<number>[]): void;
}
