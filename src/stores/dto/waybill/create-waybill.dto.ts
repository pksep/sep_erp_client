import { ActionObjectTypes } from '@sep-erp-server/zod-shared/dist';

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
  prod = 'prod', // TODO prod полностью заменить на product
  product = ActionObjectTypes.product,
  cbed = ActionObjectTypes.cbed,
  material = ActionObjectTypes.material,
  instrument = ActionObjectTypes.instrument,
  inventary = ActionObjectTypes.inventary,
  equipment = ActionObjectTypes.equipment,
  detal = ActionObjectTypes.detal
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
