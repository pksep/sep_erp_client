<template>
  <BasePage data-testid="Revision" class="revision">
    <template #title>{{ $tt('revision.title') }}</template>
    <section data-testid="Revision-Section">
      <div class="revision__switch">
        <YSwitch
          :items="state.arrData"
          :default-value="$tt('entityTypes', state.typeObject)"
          @change="({ index }) => changeTypeObject(index)"
          data-testid="Revision-Switch"
        />
      </div>
      <p
        class="revision__message"
        data-testid="Revision-Paragraph-Instructions"
      >
        <span class="revision__message__star">*</span
        >{{ $tt('revision.message') }}
      </p>
      <div class="revision__tables" data-testid="Revision-Div-MainContainer">
        <TableRevisionPagination
          v-if="state.typeObject === EntityTypes.product"
          @unmount-clear-data="productStore.clearProduct"
          @unmount="unmountTable"
          @unmount-dbl-click="unmountProductTable"
          @unmount-click="unmountClickTable"
          :is-type-changed="state.isTypeChanged"
          :search-string-placeholder="$tt('revision.table.search')"
          :type-object="EntityTypes.product"
          :total-count="state.allProductsCount"
          :items="state.allProduct"
          :title="$tt('entityNames.product')"
          data-testid="Revision-TableRevisionPagination-Products"
        />
        <TableRevisionPagination
          v-if="state.typeObject === EntityTypes.cbed"
          @unmount="unmountTable"
          @unmount-clear-data="cbedStore.clearAllCbed"
          @unmount-dbl-click="unmountCbedTable"
          @unmount-click="unmountClickTable"
          :is-type-changed="state.isTypeChanged"
          :search-string-placeholder="$tt('revision.table.searchNotProduct')"
          :type-object="EntityTypes.cbed"
          :total-count="state.totalCbedCount"
          :items="state.allCbed"
          :title="`${$tt('entityNames.cbed')} ${$tt('revision.cbedTableTitle')}`"
          data-testid="Revision-TableRevisionPagination-Cbeds"
        />
        <TableRevisionPagination
          v-if="state.typeObject === EntityTypes.detal"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-clear-data="detalStore.clearDetal"
          @unmount-dbl-click="unmountDetalTable"
          :search-string-placeholder="$tt('revision.table.searchNotProduct')"
          :is-type-changed="state.isTypeChanged"
          :type-object="EntityTypes.detal"
          :total-count="state.allDetalCount"
          :items="state.allDetal"
          :title="`${$tt('entityNames.detal')} ${$tt('revision.detalTableTitle')}`"
          data-testid="Revision-TableRevisionPagination-Detals"
        />
        <TableRevisionPagination
          v-if="state.typeObject === EntityTypes.material"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-clear-data="materialStore.clearMaterial"
          @unmount-dbl-click="unmountMaterialTable"
          :is-type-changed="state.isTypeChanged"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :type-object="EntityTypes.material"
          :total-count="state.getMaterialCount"
          :items="state.getAllMaterials"
          :title="$tt('entityNames.material')"
          data-testid="Revision-TableRevisionPagination-Materials"
        />

        <TableHistoryRevision
          v-if="state.typeObject != EntityTypes.material"
          ref="tableRevisionRef"
          :selected-item-name="state.selectedItemName"
          :type-object="state.typeObject"
          data-testid="Revision-TableRevision"
        />
        <TableHistoryRevision
          v-else
          ref="tableRevisionRef"
          :selected-item-name="state.selectedItemName"
          :type-object="state.typeObject"
          data-testid="Revision-TableRevision"
        />
      </div>
    </section>

    <ModalDetal
      v-if="state.openModal.detal"
      :id="state.parametrs.detal"
      @unmount="state.openModal.detal = false"
      :data-testid="`Revision-ModalDetal`"
    />

    <ModalCbed
      v-if="state.openModal.cbed"
      :id="state.parametrs.cbed"
      @unmount="state.openModal.cbed = false"
      :data-testid="`Revision-ModalCbed`"
    />

    <ModalProduct
      v-if="state.openModal.product"
      :id="state.parametrs.product"
      @unmount="state.openModal.product = false"
      :data-testid="`Revision-ModalProduct`"
    />
    <ModalMaterialInformation
      v-if="state.openModal.material"
      :id="state.parametrs.material"
      @close="state.openModal.material = false"
    />
    <Loader v-if="state.loader" data-testid="Revision-Loader" />
  </BasePage>
</template>
<script setup lang="ts">
import { reactive, computed, ref, onBeforeMount, watchEffect } from 'vue';
import { showMessage } from '@/utils/';
import { useScladStore } from '@/stores/sclad';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { $tt } from '@/utils/translate';
import { useMaterialStore } from '@/stores/material';
import { useRoute } from 'vue-router';

import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableRevisionPagination from '@/components/Sclad/Revision/TableRevisionPagination.vue';
import TableHistoryRevision from '@/components/Sclad/Revision/TableHistoryRevision.vue';

import {
  EntityTypes,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  ModelProduct
} from '@sep-erp-server/zod-shared';

const route = useRoute();

const scladStore = useScladStore();
const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();

const state = reactive({
  loader: false,
  arrData: [
    $tt('entityTypes', EntityTypes.product),
    $tt('entityTypes', EntityTypes.cbed),
    $tt('entityTypes', EntityTypes.detal),
    $tt('entityTypes', EntityTypes.material)
  ],
  isTypeChanged: false,
  selectItem: 1,
  sortRevision: [],
  openModal: {
    cbed: false,
    detal: false,
    product: false,
    material: false
  },
  parametrs: {
    product: null,
    cbed: null,
    detal: null,
    material: null
  },
  entity: null,
  typeObject: '',
  selectedItemName: '',
  selectedObjectId: null,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  getMaterialCount: computed(() => materialStore.getMaterialCount),
  allCbed: computed(() => cbedStore.allCbed),
  totalCbedCount: computed(() => cbedStore.totalCbedCount),
  allProduct: computed(() => productStore.allProduct),
  allProductsCount: computed(() => productStore.allProductsCount),
  allDetal: computed(() => detalStore.allDetal),
  allDetalCount: computed(() => detalStore.allDetalCount)
});
const tableRevisionRef = ref(null);

const unmountDetalTable = async (data: ModelDetal): Promise<void> => {
  state.parametrs.detal = data.id;
  state.openModal.detal = true;
};

const unmountProductTable = async (data: ModelProduct): Promise<void> => {
  state.parametrs.product = data.id;
  state.openModal.product = true;
};

const unmountCbedTable = async (data: ModelCbed): Promise<void> => {
  state.parametrs.cbed = data.id;
  state.openModal.cbed = true;
};

const unmountMaterialTable = async (data: ModelMaterial): Promise<void> => {
  state.parametrs.material = data.id;
  state.openModal.material = true;
};

const unmountClickTable = async (data: any): Promise<void> => {
  if (state.selectedObjectId === data.id) {
    state.selectedObjectId = null;
    state.selectedItemName = '';
    await tableRevisionRef.value.clearAllData();
  } else {
    state.selectedObjectId = data?.id;
    state.selectedItemName = data?.name;
  }
};

const changeTypeObject = async (data: number): Promise<void> => {
  state.isTypeChanged = true;
  filterType(data);
};

const unmountTable = async (data: any): Promise<void> => {
  const result = await scladStore.putRemains(data);

  if (result) {
    filterType(state.selectItem);
    return showMessage('', 'Количество изменено', 's');
  }

  showMessage('', 'Произошла ошибка при изменении количества', 'e');
};

watchEffect(() => {
  state.arrData = [
    $tt('entityTypes', EntityTypes.product),
    $tt('entityTypes', EntityTypes.cbed),
    $tt('entityTypes', EntityTypes.detal),
    $tt('entityTypes', EntityTypes.material)
  ];
});

const filterType = (inx: number): void | boolean => {
  state.selectItem = inx;

  state.loader = true;
  switch (state.selectItem) {
    case 0:
      state.typeObject = EntityTypes.product;
      break;
    case 1:
      state.typeObject = EntityTypes.cbed;
      break;
    case 2:
      state.typeObject = EntityTypes.detal;
      break;
    case 3:
      state.typeObject = EntityTypes.material;
      break;
    default:
      return false;
  }

  state.loader = false;
};

onBeforeMount(async () => {
  const entityId = Number(route.params.entityId);

  switch (route.params.entityType) {
    case EntityTypes.product:
      filterType(0);
      state.entity = await productStore.getAllProductById({
        id: entityId,
        modelsInclude: []
      });
      break;
    case EntityTypes.cbed:
      filterType(1);
      state.entity = await cbedStore.getOneCbEdById({
        id: entityId,
        modelsInclude: []
      });
      break;
    case EntityTypes.detal:
      state.entity = await detalStore.getOneDetal({
        id: entityId,
        modelsInclude: []
      });
      filterType(2);

      break;
    case EntityTypes.material:
      filterType(3);
      break;
    default:
      filterType(0);
  }

  if (state.entity) {
    scladStore.clearRevision();
    await unmountClickTable({
      id: entityId,
      name: state.entity.name
    });
  }
});
</script>

<style scoped>
:global(body) {
  overflow-x: auto;
}
.revision {
  display: grid;
  gap: 10px;
}

.revision__tables {
  display: grid;
  grid-template-columns: 50% 1fr;
  gap: 10px;
}

.revision__message {
  font-size: 14px;
  & .revision__message__star {
    --red1: #f42c2b;
    color: var(--red1);
  }
}

.revision__switch {
  display: flex;
  &:deep(.switch-yui-kit-list) {
    gap: 6px;
  }
  margin-top: -10px;
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}
</style>
