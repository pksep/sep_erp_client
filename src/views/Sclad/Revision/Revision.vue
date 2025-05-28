<template>
  <BasePage data-testid="Revision" class="revision">
    <template #title>Ревизия на складе</template>
    <section data-testid="Revision-Section">
      <div class="revision__switch">
        <YSwitch
          :items="state.arrData"
          :default-item="state.typeObject"
          @change="({ index }) => unmountMiniNavigation(index)"
          data-testid="Revision-Switch"
        />
      </div>
      <p
        class="revision__message"
        data-testid="Revision-Paragraph-Instructions"
      >
        <span class="revision__message__star">*</span>Для того чтобы изменения
        применились, введите требуемое кол-во в столбец "Фактическое" и нажмите
        "Enter"
      </p>
      <div class="revision__tables" data-testid="Revision-Div-MainContainer">
        <TableRevisionPagination
          v-if="state.selectItem === 0"
          @unmount_clear_data="
            () => {
              productStore.clearProduct();
            }
          "
          @unmount="unmountTable"
          @unmount_dbl_click="unmountProductTable"
          @unmount_click="unmountClickTable"
          :is-type-changed="state.isTypeChanged"
          :search-string-placeholder="'Поиск по обозначению, наименованию и номеру'"
          :type-object="EntityTypes.product"
          :total-count="state.allProductsCount"
          :items="state.allProduct"
          :title="'Изделие'"
          data-testid="Revision-TableRevisionPagination-Products"
        />
        <TableRevisionPagination
          v-if="state.selectItem === 1"
          @unmount="unmountTable"
          @unmount_clear_data="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @unmount_dbl_click="unmountCbedTable"
          @unmount_click="unmountClickTable"
          :is-type-changed="state.isTypeChanged"
          :search-string-placeholder="'Поиск по обозначению и наименованию'"
          :type-object="EntityTypes.cbed"
          :total-count="state.totalCbedCount"
          :items="state.allCbed"
          :title="'Сборочная единица (Тип СБ)'"
          data-testid="Revision-TableRevisionPagination-Cbeds"
        />
        <TableRevisionPagination
          v-if="state.selectItem === 2"
          @unmount="unmountTable"
          @unmount_click="unmountClickTable"
          @unmount_clear_data="
            () => {
              detalStore.clearDetal();
            }
          "
          :search-string-placeholder="'Поиск по обозначению и наименованию'"
          :is-type-changed="state.isTypeChanged"
          @unmount_dbl_click="unmountDetalTable"
          :type-object="EntityTypes.detal"
          :total-count="state.allDetalCount"
          :items="state.allDetal"
          :title="'Деталь (Тип Д)'"
          data-testid="Revision-TableRevisionPagination-Detals"
        />
        <TableRevisionPagination
          v-if="state.selectItem === 3"
          @unmount="unmountTable"
          @unmount_click="unmountClickTable"
          @unmount_clear_data="
            () => {
              materialStore.clearMaterial();
            }
          "
          :is-type-changed="state.isTypeChanged"
          :search-string-placeholder="'Поиск по наименованию'"
          :type-object="EntityTypes.material"
          :total-count="state.getMaterialCount"
          :items="state.getAllMaterials"
          :title="'Материалы'"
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
          :selected-item-name="state.selectedItemName"
          :type-object="state.typeObject"
          data-testid="Revision-TableRevision"
        />
      </div>
    </section>

    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrsDetal && state.typeObject === EntityTypes.detal"
      :id="state.parametrsDetal"
      :data-testid="`Revision-ModalDetal${state.parametrsDetal}`"
    />

    <ModalCbed
      :id="state.openCbed"
      :key="state.cbedModalKey"
      v-if="state.openCbed"
      :data-testid="`Revision-ModalCbed${state.cbedModalKey}`"
    />

    <ModalProduct
      :id="state.parametrsProduct"
      :key="state.productModalKey"
      v-if="state.parametrsProduct"
      :data-testid="`Revision-ModalProduct${state.parametrsProduct}`"
    />
    <Loader v-if="state.loader" data-testid="Revision-Loader" />
  </BasePage>
</template>
<script setup lang="ts">
import { reactive, computed, ref, onBeforeMount } from 'vue';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { useScladStore } from '@/stores/sclad';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useMaterialStore } from '@/stores/material';
import { useRoute } from 'vue-router';

import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableRevisionPagination from '@/components/Sclad/Revision/TableRevisionPagination';
import TableHistoryRevision from '@/components/Sclad/Revision/TableHistoryRevision';

import { EntityTypes } from '@sep-erp-server/zod-shared';

const route = useRoute();

const scladStore = useScladStore();
const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();

const state = reactive({
  loader: false,
  arrData: ['Изделия', 'Сборки', 'Детали', 'Материалы'],
  isTypeChanged: false,
  selectItem: 1,
  sortRevision: [],
  typeObject: '',
  openCbed: null,
  cbedModalKey: null,
  detalModalKey: null,
  parametrsDetal: null,
  parametrsProduct: null,
  productModalKey: null,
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

const unmountDetalTable = async (data: any): Promise<void> => {
  state.parametrsDetal = data.id;
  state.detalModalKey = random(1, 999);
};

const unmountProductTable = async (data: any): Promise<void> => {
  state.parametrsProduct = data.id;
  state.productModalKey = random(1, 999);
};

const unmountCbedTable = async (data: any): Promise<void> => {
  state.openCbed = data.id;
  state.cbedModalKey = random(1, 999);
};

const unmountClickTable = async (data: any): Promise<void> => {
  if (state.selectedObjectId === data.item.id) {
    state.selectedObjectId = null;
    state.selectedItemName = '';
    await tableRevisionRef.value.clearAllData();
  } else {
    state.selectedObjectId = data?.item?.id;
    state.selectedItemName = data?.item?.name;
  }
};

const unmountMiniNavigation = async (data: number): Promise<void> => {
  state.isTypeChanged = true;
  await filterType(data);
};

const unmountTable = async (data: any): Promise<void> => {
  const result = await scladStore.putRemains(data);

  if (result) {
    filterType(state.selectItem);
    return showMessage('', 'Количество изменено', 's');
  }

  showMessage('', 'Произошла ошибка при изменении количества', 'e');
};

const filterType = async (inx: number): Promise<void | boolean> => {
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
  let entity;
  const entityId = Number(route.params.entityId);
  switch (route.params.entityType) {
    case EntityTypes.product:
      await filterType(0);
      entity = await productStore.getAllProductById({
        id: entityId,
        modelsInclude: []
      });
      break;
    case EntityTypes.cbed:
      await filterType(1);
      entity = await cbedStore.getOneCbEdById({
        id: entityId,
        modelsInclude: []
      });
      break;
    case EntityTypes.detal:
      entity = await detalStore.getOneDetal({
        id: entityId,
        modelsInclude: []
      });
      await filterType(2);

      break;
    case EntityTypes.material:
      filterType(3);
      break;
    default:
      filterType(0);
  }

  if (entity) {
    await scladStore.clearRevision();
    await unmountClickTable({
      item: {
        id: entityId,
        name: entity.name
      }
    });
  }
});
</script>

<style scoped>
.revision {
  display: grid;
  gap: 10px;
}

.revision__tables {
  display: grid;
  grid-template-columns: 50% 50%;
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
  margin-top: -15px;
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}
</style>
