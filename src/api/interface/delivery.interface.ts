import {
  EnumStatusOrder,
  InstansMaterial,
  ModelDeliveries
} from '@pksep/zod-shared';

export interface IModelDeliveriesExtended extends ModelDeliveries {
  status_computed?: EnumStatusOrder | null;
  positions_count?: number | null;
}

export interface IDeliveryByCompanyPosition {
  deliveryId: number;
  deliveryPositionIndex: number;
  entityId: number;
  type: string;
  name: string;
  image: string | null;
  unit: string;
  quantity: number;
  orderedQuantity?: number;
  availableQuantity?: number;
  instance_type?: InstansMaterial | null;
  sum: number;
  description: string;
  aliases: string[];
}

export interface IDeliveryByCompany {
  id: number;
  delivery_position_list: IDeliveryByCompanyPosition[];
}
