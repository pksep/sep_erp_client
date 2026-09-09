<template>
  <BasePage
    class="ostatki-pcbd"
    data-testid="OstatkPCBD-Div-Container"
    data-tour-id="OstatkPCBD-Main"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ $tt('views.ostatkiPCBD.title') }}
      {{ $tt('views.ostatkiPCBD.additionToTitle') }}
    </template>
    <template #default>
      <section class="ostatki-pcbd__section" data-testid="OstatkPCBD-Section">
        <OstatkiPCBDTable
          data-testid="OstatkPCBD-Product"
          :entity="state.activeEntity['product']"
          :is-loading="state.isProductLoading"
          :is-paginating="state.isProductPaginating"
          :is-show-in-kit="false"
          :items="state.allProduct"
          :items-count="state.allProductsCount"
          :key-search-text="$tt('tables.product.placeholder')"
          :search-string="state.qProduct"
          :title="$tt('tables.product.title')"
          :type="ActionEntityTypes.product"
          @clear-item-data="
            () => {
              productStore.clearProduct();
            }
          "
          @click-item="setProduct"
          @dblclick-item="
            (id: number) => openinfoModal(id, EntityTypes.product)
          "
          @pagination-fetch="loadProduction"
          @unmount-search="(value: string) => handleProductSearch(value)"
        />
        <OstatkiPCBDTable
          data-testid="OstatkPCBD-Cbed"
          :entity="state.activeEntity['cbed']"
          :is-loading="state.isCbedLoading"
          :is-paginating="state.isCbedPaginating"
          :is-show-in-kit="true"
          :items="state.allCbed"
          :items-count="state.totalCbedCount"
          :key-search-text="$tt('tables.cbed.placeholder')"
          :relative-data="state.relative"
          :search-string="state.qCbed"
          :title="$tt('tables.cbed.title')"
          :type="ActionEntityTypes.cbed"
          @clear-item-data="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @click-item="setCbed"
          @dblclick-item="(id: number) => openinfoModal(id, EntityTypes.cbed)"
          @pagination-fetch="loadCbed"
          @unmount-search="(value: string) => handleCbedSearch(value)"
        />
        <OstatkiPCBDTable
          data-testid="OstatkPCBD-Detal"
          :entity="state.activeEntity['detal']"
          :is-loading="state.isDetalLoading"
          :is-paginating="state.isDetalPaginating"
          :is-show-in-kit="true"
          :items="state.allDetal"
          :items-count="state.allDetalCount"
          :key-search-text="$tt('tables.cbed.placeholder')"
          :relative-data="state.relativeDetal"
          :search-string="state.qDetal"
          :title="$tt('tables.detal.title')"
          :type="ActionEntityTypes.detal"
          @clear-item-data="
            () => {
              detalStore.clearDetal();
            }
          "
          @click-item="setDetal"
          @dblclick-item="(id: number) => openinfoModal(id, EntityTypes.detal)"
          @pagination-fetch="loadDetal"
          @unmount-search="(value: string) => handleDetalSearch(value)"
        />
      </section>
      <ModalDetal
        :id="Number(state.parameters.detal)"
        :data-testid="`OstatkPCBD-ModalDetal${state.parameters.detal}`"
        :open="state.show.detal"
        @unmount-close="unmountCloseModal"
      />
      <ModalCbed
        :id="Number(state.parameters.cbed)"
        :data-testid="`OstatkPCBD-ModalCbed${state.parameters.cbed}`"
        :open="state.show.cbed"
        @unmount-close="unmountCloseModal"
      />
      <ModalProduct
        :id="Number(state.parameters.product)"
        :data-testid="`OstatkPCBD-ModalProduct${state.parameters.product}`"
        :open="state.show.product"
        @unmount-close="unmountCloseModal"
      />
      <Loader v-if="state.loader" data-testid="OstatkPCBD-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { ostatkPCBDTour } from './ostatk-pcbd.tour';
import { reactive, computed, defineAsyncComponent } from 'vue';

import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';

import OstatkiPCBDTable from '@/components/Sclad/OstatkPCBD/OstatkiPCBDTable.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  ActionEntityTypes,
  EntityTypes,
  GetRemainsCbedDtoZodType,
  GetRemainsDetalDtoType,
  GetRemainsProductDtoZodType,
  ParentTypeEnum
} from '@pksep/zod-shared';
import useFilters from '@/extensions/filters/use-filter';

const props = defineProps<{
  qProduct?: string;
  qCbed?: string;
  qDetal?: string;
}>();

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const cbedStore = useCbedStore();
const productStore = useProductStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const { setQueries } = useFilters();

const state = reactive({
  listDetalIds: [],
  listCbedIds: [],
  isProductLoading: false,
  isCbedLoading: false,
  isDetalLoading: false,
  isProductPaginating: false,
  isCbedPaginating: false,
  isDetalPaginating: false,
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
  relativeDetal: {
    parentType: null,
    parentId: null
  },
  loader: false,
  qProduct: props.qProduct || '',
  qCbed: props.qCbed || '',
  qDetal: props.qDetal || '',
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

const unmountCloseModal = (): void => {
  state.show.cbed = false;
  state.show.detal = false;
  state.show.product = false;
};

/**
 * Храним независимые поисковые строки по каждой таблице в query,
 * чтобы можно было восстанавливать сразу несколько фильтров.
 */
const syncQueries = (): void => {
  setQueries({
    qProduct: state.qProduct || undefined,
    qCbed: state.qCbed || undefined,
    qDetal: state.qDetal || undefined
  });
};

const handleProductSearch = (value: string): void => {
  state.qProduct = value;
  syncQueries();
};

const handleCbedSearch = (value: string): void => {
  state.qCbed = value;
  syncQueries();
};

const handleDetalSearch = (value: string): void => {
  state.qDetal = value;
  syncQueries();
};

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
  state.relativeDetal = {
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

  state.relativeDetal = {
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

const loadProduction = async (data: GetRemainsProductDtoZodType) => {
  if (state.allProduct.length) {
    state.isProductPaginating = true;
  } else {
    state.isProductLoading = true;
  }
  try {
    await productStore.getProductRemains(data);
  } finally {
    state.isProductPaginating = false;
    state.isProductLoading = false;
  }
};

const loadCbed = async (data: GetRemainsCbedDtoZodType) => {
  if (state.allCbed.length) {
    state.isCbedPaginating = true;
  } else {
    state.isCbedLoading = true;
  }
  try {
    await cbedStore.getCbedRemains(data);
  } finally {
    state.isCbedPaginating = false;
    state.isCbedLoading = false;
  }
};

const loadDetal = async (data: GetRemainsDetalDtoType) => {
  if (state.allDetal.length) {
    state.isDetalPaginating = true;
  } else {
    state.isDetalLoading = true;
  }
  try {
    await detalStore.getDetalRemains(data);
  } finally {
    state.isDetalPaginating = false;
    state.isDetalLoading = false;
  }
};

const { startThisTour } = useTour('ostatk-pcbd-tour', ostatkPCBDTour);
</script>

<style scoped>
.ostatki-pcbd__section {
  display: flex;

  gap: 10px;
}

.ostatki-pcbd__section > * {
  flex: 1 1 0;
}
</style>
