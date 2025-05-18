<template>
  <BasePage data-testid="OstatkPCBD-Div-Container" class="ostatki-pcbd">
    <template #title>
      {{ $tt('views.ostatkiPCBD.title') }}
      {{ $tt('views.ostatkiPCBD.additionToTitle') }}
    </template>
    <template #default>
      <section data-testid="OstatkPCBD-Section" class="ostatki-pcbd__section">
        <OstatkiPCBDTable
          type="product"
          :items="state.allProduct"
          :itemsCount="state.allProductsCount"
          :isShowInKit="false"
          title="Изделие"
          keySearchText="Поиск по артиклу, наименованию и номеру"
          @paginationFetch="
            async data => {
              await productStore.getProductRemains(data);
            }
          "
          @clickItem="setProduct"
          @clearItemData="
            () => {
              productStore.clearProduct();
            }
          "
          @dblclickItem="infoModalProduct"
          data-testid="OstatkPCBD-Product"
        />
        <OstatkiPCBDTable
          type="cbed"
          :items="state.allCbed"
          :isShowInKit="true"
          :itemsCount="state.totalCbedCount"
          title="Сборочная единица (Тип СБ)"
          :listCbedIdsProps="state.listCbedIds"
          keySearchText="Поиск по артиклу и наименованию"
          @paginationFetch="
            async data => {
              await cbedStore.getCbedRemains(data);
            }
          "
          @clickItem="setCbed"
          @clearItemData="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @dblclickItem="infoModalCbed"
          data-testid="OstatkPCBD-Cbed"
        />
        <OstatkiPCBDTable
          type="detal"
          :items="state.allDetal"
          :itemsCount="state.allDetalCount"
          :isShowInKit="true"
          title="Деталь (Тип Д)"
          :listDetalIdsProps="state.listDetalIds"
          keySearchText="Поиск по артиклу и наименованию"
          @paginationFetch="
            async data => {
              await detalStore.getDetalRemains(data);
            }
          "
          @clearItemData="
            () => {
              detalStore.clearDetal();
            }
          "
          @dblclickItem="infoDetal"
          data-testid="OstatkPCBD-Detal"
        />
      </section>
      <ModalDetal
        :open="state.show.detal"
        @unmount="state.show.detal = false"
        :id="state.parameters.detal"
        :data-testid="`OstatkPCBD-ModalDetal${state.parameters.detal}`"
      />
      <ModalCbed
        :open="state.show.cbed"
        :id="state.parameters.cbed"
        @unmount="state.show.cbed = false"
        :data-testid="`OstatkPCBD-ModalCbed${state.parameters.cbed}`"
      />
      <ModalProduct
        :open="state.show.product"
        :id="state.parameters.product"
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

const cbedStore = useCbedStore();
const productStore = useProductStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();

const state = reactive({
  listDetalIds: [],
  listCbedIds: [],

  tr: null,
  tr_cb: null,
  tr_product: null,

  selectedCbEd: null,
  selecteProduct: null,
  selectedDetal: null,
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

const infoModalCbed = (id: number): false | void => {
  if (!id) return false;
  state.parameters.cbed = id;
  state.show.cbed = true;
};

const infoModalProduct = (id: number): false | void => {
  if (!id) return false;
  state.parameters.product = id;
  state.show.product = true;
};

const infoDetal = (id: number): false | void => {
  if (!id) return false;
  state.parameters.detal = id;
  state.show.detal = true;
};

const setCbed = async ({ item }) => {
  if (Array.isArray(item.listDetal)) {
    state.listDetalIds = item.listDetal.map(listDetalItem => listDetalItem.id);
  }
};

const setProduct = async ({ item }) => {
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
