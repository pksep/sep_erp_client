import { EnumOrderSuppliersItemStatus } from '@/components/Sclad/OrderSuppliers/enum';
import { TOrderSuppliersBadges } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { EnumStatusOrder } from '@pksep/zod-shared';
import { $tt } from '../translate';

export interface IDeliveryStatusComputedMeta {
  badgeType: TOrderSuppliersBadges;
  statusKey: EnumOrderSuppliersItemStatus | null;
  statusValue: string;
}

/**
 * Возвращает данные для бейджа статуса заказа у поставщика
 */
export const getDeliveryStatusBadge = (
  statusComputed?: EnumStatusOrder | null
): IDeliveryStatusComputedMeta => {
  switch (statusComputed) {
    case EnumStatusOrder.archive:
      return {
        badgeType: 'pink',
        statusKey: EnumOrderSuppliersItemStatus.archive,
        statusValue: $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.archive}`
        )
      };

    case EnumStatusOrder.overdue:
      return {
        badgeType: 'red',
        statusKey: EnumOrderSuppliersItemStatus.overdue,
        statusValue: $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.overdue}`
        )
      };

    case EnumStatusOrder.shipped:
      return {
        badgeType: 'green',
        statusKey: EnumOrderSuppliersItemStatus.shipped,
        statusValue: $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.shipped}`
        )
      };

    case EnumStatusOrder.ordered:
      return {
        badgeType: 'yellow',
        statusKey: EnumOrderSuppliersItemStatus.ordered,
        statusValue: $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.ordered}`
        )
      };

    default:
      return {
        badgeType: 'yellow',
        statusKey: null,
        statusValue: ''
      };
  }
};
