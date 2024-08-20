<template>
  <div>
    <h3>Ревизия на складе</h3>

    <p style="font-size: 14px">
      <span style="color: red; font-size: 20px">*</span>
      Для того чтобы изменения применились, <br />
      введите требуемое кол-во в столбец "Фактическое" и нажмите "Enter"
    </p>

    <div class="main">
      <div class="mini_navigation">
        <MiniNavigation
          @unmount="filterType"
          :arrData="state.arrData"
          :pos="'x'"
          :default_item="false"
        />
      </div>
      <div class="main_container">
        <TableRevisionPagination
          v-if="state.selectItem === 1"
          @unmount_clear_data="
            () => {
              productStore.clearProduct();
            }
          "
          @unmount="unmountTable"
          @unmount_dbl_click="unmountProductTable"
          @unmount_click="unmount_click_table"
          :search-string-placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
          :type-object="EntityTypes.product"
          :total-count="state.allProductsCount"
          :items="state.allProduct"
          :title="'Изделие'"
        />
        <TableRevisionPagination
          v-if="state.selectItem === 2"
          @unmount="unmountTable"
          @unmount_clear_data="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @unmount_dbl_click="unmountCbedTable"
          @unmount_click="unmount_click_table"
          :search-string-placeholder="'Поиск по Артиклу и Наименованию'"
          :type-object="EntityTypes.cbed"
          :total-count="state.totalCbedCount"
          :items="state.allCbed"
          :title="'Сборочная единица (Тип СБ)'"
        />
        <TableRevisionPagination
          v-if="state.selectItem === 3"
          @unmount="unmountTable"
          @unmount_click="unmount_click_table"
          @unmount_clear_data="
            () => {
              detalStore.clearDetal();
            }
          "
          :search-string-placeholder="'Поиск по Артиклу и Наименованию'"
          @unmount_dbl_click="unmountDetalTable"
          :type-object="EntityTypes.detal"
          :total-count="state.allDetalCount"
          :items="state.allDetal"
          :title="'Деталь (Тип Д)'"
        />
        <TableRevisionPagination
          v-if="state.selectItem === 4"
          @unmount="unmountTable"
          @unmount_click="unmount_click_table"
          @unmount_clear_data="
            () => {
              materialStore.clearMaterial();
            }
          "
          :search-string-placeholder="'Поиск по Наименованию'"
          :type-object="EntityTypes.material"
          :total-count="state.getMaterialCount"
          :items="state.getAllMaterials"
          :title="'Материалы'"
        />

        <TableRevision
          ref="tableRevisionRef"
          :selected-item-name="state.selectedItemName"
          :type-object="state.typeObject"
        />
      </div>
    </div>
  </div>

  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrsDetal && state.typeObject === EntityTypes.detal"
    :id="state.parametrsDetal"
  />

  <ModalCbed
    :id="state.openCbed"
    :key="state.cbedModalKey"
    v-if="state.openCbed"
  />

  <ModalProduct
    :id="state.parametrsProduct"
    :key="state.productModalKey"
    v-if="state.parametrsProduct"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import TableRevision from '@/components/Sclad/Revision/TableRevision';
import { reactive, computed, onBeforeMount, ref } from 'vue';
import { useScladStore } from '@/stores/sclad';
import { random } from 'lodash';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { EntityTypes } from '@/utils/enum';
import { useDetalStore } from '@/stores/detal';
import TableRevisionPagination from '@/components/Sclad/Revision/TableRevisionPagination';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { useMaterialStore } from '@/stores/material';

const scladStore = useScladStore();
const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();

const state = reactive({
  loader: false,
  arrData: ['Изделия', 'Сборки', 'Детали', 'Материалы'],
  selectItem: 0,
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
  allDetalCount: computed(() => detalStore.allDetalCount),
  getRevisions: computed(() => scladStore.getRevisions)
});
const tableRevisionRef = ref(null);

const unmountDetalTable = async data => {
  state.parametrsDetal = data.id;
  state.detalModalKey = random(1, 999);
};

const unmountProductTable = async data => {
  state.parametrsProduct = data.id;
  state.productModalKey = random(1, 999);
};

const unmountCbedTable = async data => {
  state.openCbed = data.id;
  state.cbedModalKey = random(1, 999);
};

const unmount_click_table = async data => {
  if (state.selectedObjectId === data.item.id) {
    state.selectedObjectId = null;
    state.selectedItemName = '';
    await tableRevisionRef.value.clearAllData();
  } else {
    state.selectedObjectId = data?.item?.id;
    state.selectedItemName = data?.item?.name;
  }
};

const unmountTable = async data => {
  const result = await scladStore.putRemains(data);

  if (result) {
    filterType(state.selectItem + 1);
    return showMessage('', 'Количество изменено', 's');
  }

  showMessage('', 'Произошла ошибка при изменении количества', 'e');
};

const filterType = async number => {
  state.selectItem = number;

  state.loader = true;
  switch (state.selectItem) {
    case 1:
      state.typeObject = EntityTypes.product;
      break;
    case 2:
      state.typeObject = EntityTypes.cbed;
      break;
    case 3:
      state.typeObject = EntityTypes.detal;
      break;
    case 4:
      state.typeObject = EntityTypes.material;
      break;
    default:
      return false;
  }
  state.sortRevision = state.getRevisions.filter(
    el => el.type_object === state.typeObject
  );
  state.loader = false;
};

onBeforeMount(async () => {
  await filterType(1);
  state.sortRevision = state.getRevisions.filter(
    el => el.type_object === EntityTypes.product
  );
});
</script>

<style scoped>
.main {
  display: flex;
  flex-direction: column;
}

.main_container {
  display: flex;
}
.main_container > div:first-child {
  width: 800px !important;
}
.main_container > div > :first-child > table {
  width: 800px !important;
}

.main_container > div:last-child {
  margin-left: 50px;
  width: 600px;
  max-width: 600px;
}
</style>
