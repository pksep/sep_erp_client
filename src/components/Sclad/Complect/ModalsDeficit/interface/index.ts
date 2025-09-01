import { ITableItemState, IYModal } from '@/UI/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';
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
