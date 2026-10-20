import type { EffectScope, Ref } from 'vue';

export interface ISupplierOrderDetailsHarness {
  props: { open: boolean; deliveryId: number };
  state: {
    delivery: Ref<{ id: number; documents: object[] } | null>;
    loader: Ref<boolean>;
    isFetchError: Ref<boolean>;
    loadDelivery: () => Promise<void>;
  };
  scope: EffectScope;
}
