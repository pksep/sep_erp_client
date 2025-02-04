import { ActionEntityTypes } from '@sep-erp-server/zod-shared/dist';

export interface IProductList {
  art: string;
  name: string;
  id: number;
  kol: number;
  ez: number;
  description: string;
  sum: number;
  worker_id?: number;
  type: PositionItemType;
  units_type?: number;
  kitsSelected?: IKitSelected[];
}

export enum WaybilTypeComingEnums {
  provider = 'Поставщики',
  metal = 'Металлообработка',
  cbed = 'Сборка'
}

export enum PositionItemType {
  product = ActionEntityTypes.product,
  cbed = ActionEntityTypes.cbed,
  material = ActionEntityTypes.material,
  instrument = ActionEntityTypes.instrument,
  inventary = ActionEntityTypes.inventary,
  equipment = ActionEntityTypes.equipment,
  detal = ActionEntityTypes.detal
}
export interface IKitSelected {
  id: number;
  count_to_received: number;
}

export class CreateWaybillDto {
  readonly id: number;
  readonly provider_id: number | string = 'null';
  readonly product_list: IProductList[];
  readonly docs: string;
  readonly description: string;
  readonly sclad: boolean;
  readonly typeComing: WaybilTypeComingEnums;
}
