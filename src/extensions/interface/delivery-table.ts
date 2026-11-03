import type { Ref } from 'vue';
import type useDelivery from '@/api/delivery';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';

export interface IDeliveryTable {
  getAllDeliveries: Ref<IModelDeliveriesExtended[]>;
  getAllDeliveriesCount: Ref<number>;
  fetchGetDeliveriesPagination: ReturnType<
    typeof useDelivery
  >['fetchGetDeliveriesPagination'];
  clearDelivery: () => void;
}
