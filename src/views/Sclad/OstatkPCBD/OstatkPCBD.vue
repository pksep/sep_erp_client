<template>
  <BasePage data-testid="OstatkPCBD-Div-Container" class="ostatki-pcbd">
    <template #title>
      {{ $tt('views.ostatkiPCBD.title') }}
      {{ $tt('views.ostatkiPCBD.additionToTitle') }}
    </template>
    <template #default>
      <section data-testid="OstatkPCBD-Section" class="ostatki-pcbd__section">
        <OstatkiPCBDTable
          :type="ActionEntityTypes.product"
          :items="state.allProduct"
          :items-count="state.allProductsCount"
          :is-show-in-kit="false"
          :entity="state.activeEntity['product']"
          :title="$tt('tables.product.title')"
          :key-search-text="$tt('tables.product.placeholder')"
          @pagination-fetch="
            async data => {
              await productStore.getProductRemains(data);
            }
          "
          @click-item="setProduct"
          @clear-item-data="
            () => {
              productStore.clearProduct();
            }
          "
          @dblclick-item="
            (id: number) => openinfoModal(id, EntityTypes.product)
          "
          data-testid="OstatkPCBD-Product"
        />
        <OstatkiPCBDTable
          :type="ActionEntityTypes.cbed"
          :items="state.allCbed"
          :is-show-in-kit="true"
          :items-count="state.totalCbedCount"
          :entity="state.activeEntity['cbed']"
          :title="$tt('tables.cbed.title')"
          :relative-data="state.relative"
          :key-search-text="$tt('tables.cbed.placeholder')"
          @pagination-fetch="
            async data => {
              await cbedStore.getCbedRemains(data);
            }
          "
          @click-item="setCbed"
          @clear-item-data="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @dblclick-item="(id: number) => openinfoModal(id, EntityTypes.cbed)"
          data-testid="OstatkPCBD-Cbed"
        />
        <OstatkiPCBDTable
          :type="ActionEntityTypes.detal"
          :items="state.allDetal"
          :items-count="state.allDetalCount"
          :is-show-in-kit="true"
          :title="$tt('tables.detal.title')"
          :entity="state.activeEntity['detal']"
          :relative-data="state.relative"
          :key-search-text="$tt('tables.cbed.placeholder')"
          @click-item="setDetal"
          @pagination-fetch="
            async data => {
              await detalStore.getDetalRemains(data);
            }
          "
          @clear-item-data="
            () => {
              detalStore.clearDetal();
            }
          "
          @dblclick-item="(id: number) => openinfoModal(id, EntityTypes.detal)"
          data-testid="OstatkPCBD-Detal"
        />
      </section>
      <ModalDetal
        :open="state.show.detal"
        @unmount="state.show.detal = false"
        :id="Number(state.parameters.detal)"
        :data-testid="`OstatkPCBD-ModalDetal${state.parameters.detal}`"
      />
      <ModalCbed
        :open="state.show.cbed"
        :id="Number(state.parameters.cbed)"
        @unmount="state.show.cbed = false"
        :data-testid="`OstatkPCBD-ModalCbed${state.parameters.cbed}`"
      />
      <ModalProduct
        :open="state.show.product"
        :id="Number(state.parameters.product)"
        @unmount="state.show.product = false"
        :data-testid="`OstatkPCBD-ModalProduct${state.parameters.product}`"
      />
      <Loader v-if="state.loader" data-testid="OstatkPCBD-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { reactive, computed } from 'vue';

import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';

import OstatkiPCBDTable from '@/components/Sclad/OstatkPCBD/OstatkiPCBDTable';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import {
  ActionEntityTypes,
  EntityTypes,
  ParentTypeEnum
} from '@sep-erp-server/zod-shared';

const cbedStore = useCbedStore();
const productStore = useProductStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();

const state = reactive({
  listDetalIds: [],
  listCbedIds: [],
  activeEntity: {
    product: null,
    cbed: null,
    detal: null
  },
  parameters: {
    cbed: null,
    detal: null,
    product: null
  },
  show: {
    cbed: false,
    detal: false,
    product: false,
    confirmModal: false
  },
  relative: {
    parentType: null,
    parentId: null
  },
  loader: false,
  allDetal: computed(() => detalStore.allDetal),
  allCbed: computed(() => cbedStore.allCbed),
  allProduct: computed(() => productStore.allProduct),
  allDetalCount: computed(() => detalStore.allDetalCount),
  totalCbedCount: computed(() => cbedStore.totalCbedCount),
  allProductsCount: computed(() => productStore.allProductsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'residuals', true)
  )
});

const openinfoModal = (id: number, entity: EntityTypes): false | void => {
  if (!id) return false;
  state.parameters[entity] = id;
  state.show[entity] = true;
};

const useSet = ({ entity, isActive }) => {
  if (state.activeEntity[entity]?.isActive) {
    state.activeEntity[entity].isPassive = true;
    state.activeEntity[entity].isActive = false;
  } else if (
    state.activeEntity[entity] &&
    !state.activeEntity[entity]?.isActive &&
    !isActive
  ) {
    state.activeEntity[entity].isPassive = false;
    state.activeEntity[entity].isActive = true;
  }
};

const setDetal = ({ item, isActive }) => {
  state.activeEntity['detal'] = {
    id: item.id,
    isActive,
    isPassive: false
  };
  useSet({ entity: 'cbed', isActive });
  if (state.activeEntity['product']?.isActive) {
    state.activeEntity['product'].isPassive = true;
    state.activeEntity['product'].isActive = false;
  }
};

const setCbed = ({ item, isActive }) => {
  state.activeEntity['cbed'] = {
    id: item.id,
    isActive,
    isPassive: false
  };
  state.relative = {
    parentId: item.id,
    parentType: ParentTypeEnum.cbed
  };
  useSet({ entity: 'product', isActive });
  if (
    state.activeEntity['detal']?.isActive ||
    state.activeEntity['detal']?.isPassive
  ) {
    state.activeEntity['detal'].isActive = false;
    state.activeEntity['detal'].isPassive = false;
  }

  // if (Array.isArray(item.listDetal)) {
  //   state.listDetalIds = item.listDetal.map(listDetalItem => listDetalItem.id);
  // }
};

const setProduct = ({ item, isActive }) => {
  state.activeEntity['product'] = {
    id: item.id,
    isActive,
    isPassive: false
  };

  state.relative = {
    parentId: item.id,
    parentType: ParentTypeEnum.product
  };

  if (
    state.activeEntity['cbed']?.isActive ||
    state.activeEntity['cbed']?.isPassive
  ) {
    state.activeEntity['cbed'].isActive = false;
    state.activeEntity['cbed'].isPassive = false;
  }
  if (
    state.activeEntity['detal']?.isActive ||
    state.activeEntity['detal']?.isPassive
  ) {
    state.activeEntity['detal'].isActive = false;
    state.activeEntity['detal'].isPassive = false;
  }
  if (Array.isArray(item.listCbed)) {
    state.listCbedIds = item.listCbed.map(listCbedItem => listCbedItem.id);
  }
  if (Array.isArray(item.listDetal)) {
    state.listDetalIds = item.listDetal.map(listDetalItem => listDetalItem.id);
  }
};
</script>

<style scoped>
.ostatki-pcbd__section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
