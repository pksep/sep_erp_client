import { computed } from 'vue';

import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useMaterialStore } from '@/stores/material';
import { useInstrumentStore } from '@/stores/instrument';

const stores = {
  product: computed(() => useProductStore()),
  cbed: computed(() => useCbedStore()),
  detal: computed(() => useDetalStore()),
  instrument: computed(() => useInstrumentStore()),
  material: computed(() => useMaterialStore())
};

export const useBanDetal = async (type: ActionEntityTypes, id: number) => {
  switch (type) {
    case ActionEntityTypes.product:
      await stores.product.value.fetchDeleteProduct(id);
      break;
    case ActionEntityTypes.cbed:
      await stores.cbed.value.deleteCbedById(id);
      break;
    case ActionEntityTypes.instrument:
      await stores.instrument.value.banNameInstrument(id);
      break;
    case ActionEntityTypes.material:
      await stores.material.value.bannedMaterial(id);
      break;
    default:
      await stores.detal.value.deleteDetelyId(id);
      break;
  }
};
