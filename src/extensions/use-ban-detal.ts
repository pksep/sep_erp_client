import { computed } from 'vue';

import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

const stores = {
  product: computed(() => useProductStore()),
  cbed: computed(() => useCbedStore()),
  detal: computed(() => useDetalStore())
};

export const useBanDetal = async (type: ActionObjectTypes, id: number) => {
  switch (type) {
    case ActionObjectTypes.product:
      await stores.product.value.fetchDeleteProduct(id);
      break;
    case ActionObjectTypes.cbed:
      await stores.cbed.value.deleteCbedById(id);
      break;
    default:
      await stores.detal.value.deleteDetelyId(id);
      break;
  }
};
