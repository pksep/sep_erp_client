import type { ITagOption } from '@/components/interface';
import { EnumStatusOrder } from '@pksep/zod-shared';
import { getDeliveryStatusBadge } from './get-delivery-status-badge.utils';

export const orderedDeliveryStatusFilterOption: ITagOption<EnumStatusOrder> = {
  label: getDeliveryStatusBadge(EnumStatusOrder.ordered).statusValue,
  value: EnumStatusOrder.ordered,
  type: 'yellow'
};

export const shippedDeliveryStatusFilterOption: ITagOption<EnumStatusOrder> = {
  label: getDeliveryStatusBadge(EnumStatusOrder.shipped).statusValue,
  value: EnumStatusOrder.shipped,
  type: 'green'
};

export const archiveDeliveryStatusFilterOption: ITagOption<EnumStatusOrder> = {
  label: getDeliveryStatusBadge(EnumStatusOrder.archive).statusValue,
  value: EnumStatusOrder.archive,
  type: 'pink'
};

export const overdueDeliveryStatusFilterOption: ITagOption<EnumStatusOrder> = {
  label: getDeliveryStatusBadge(EnumStatusOrder.overdue).statusValue,
  value: EnumStatusOrder.overdue,
  type: 'red'
};

export const deliveryStatusFilterOptionsBase: ITagOption<EnumStatusOrder>[] = [
  orderedDeliveryStatusFilterOption,
  shippedDeliveryStatusFilterOption,
  archiveDeliveryStatusFilterOption
];

export const deliveryStatusFilterOptions: ITagOption<EnumStatusOrder>[] = [
  ...deliveryStatusFilterOptionsBase,
  overdueDeliveryStatusFilterOption
];
