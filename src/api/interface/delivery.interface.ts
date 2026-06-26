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
  deliveryPositionId: number;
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
  delivery_positions: IDeliveryByCompanyPosition[];
}
