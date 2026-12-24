import { EnumEntityDeliveryItem } from '@pksep/zod-shared';

export enum EnumOrderSuppliersItem {
  provider = 'provider',
  providerMaterials = 'providerMaterials',
  assemble = 'assemble',
  product = 'product',
  detal = 'detal'
}

export const supplierOrderMaterialTypes = [EnumEntityDeliveryItem.material];
export const supplierOrderNonMaterialTypes = [
  EnumEntityDeliveryItem.instrument,
  EnumEntityDeliveryItem.equipment,
  EnumEntityDeliveryItem.inventary
];

export enum EnumOrderSuppliersItemStatus {
  ordered = 'ordered',
  shipped = 'shipped',
  overdue = 'overdue',
  archive = 'archive'
}

export enum EnumOrderSuppliers {
  provider = 'provider',
  stock = 'stock'
}
