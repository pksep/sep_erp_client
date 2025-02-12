import { computed } from 'vue';

import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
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

export const useBanDetal = async (type: ActionObjectTypes, id: number) => {
  switch (type) {
    case ActionObjectTypes.product:
      await stores.product.value.fetchDeleteProduct(id);
      break;
    case ActionObjectTypes.cbed:
      await stores.cbed.value.deleteCbedById(id);
      break;
    case ActionObjectTypes.instrument:
      await stores.instrument.value.banNameInstrument(id);
      break;
    case ActionObjectTypes.material:
      await stores.material.value.bannedMaterial(id);
      break;
    default:
      await stores.detal.value.deleteDetelyId(id);
      break;
  }
};
