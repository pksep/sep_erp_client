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
          v-if="state.selectItem == 1"
          @clearData="
            () => {
              productStore.clearProduct();
            }
          "
          @unmount="unmount_table"
          @dbl_click_function="unmountProductTable"
          @unmount_click="unmount_click_table"
          :searchStringPlaceholder="'Поиск по Артиклу, Наименованию и Номеру'"
          :typeObject="revisionObject.product"
          :totalCount="state.allProductsCount"
          :items="state.allProduct"
          :title="'Изделие'"
        />
        <TableRevisionPagination
          v-if="state.selectItem == 2"
          @unmount="unmount_table"
          @clearData="
            () => {
              cbedStore.clearAllCbed();
            }
          "
          @dbl_click_function="unmountCbedTable"
          @unmount_click="unmount_click_table"
          :searchStringPlaceholder="'Поиск по Артиклу и Наименованию'"
          :typeObject="revisionObject.cbed"
          :totalCount="state.totalCbedCount"
          :items="state.allCbed"
          :title="'Сборочная единица (Тип СБ)'"
        />
        <TableRevisionPagination
          v-if="state.selectItem == 3"
          @unmount="unmount_table"
          @unmount_click="unmount_click_table"
          @clearData="
            () => {
              detalStore.clearDetal();
            }
          "
          :searchStringPlaceholder="'Поиск по Артиклу и Наименованию'"
          @dbl_click_function="unmountDetalTable"
          :typeObject="revisionObject.detal"
          :totalCount="state.allDetalCount"
          :items="state.allDetal"
          :title="'Деталь (Тип Д)'"
        />
        <TableRevisionPagination
          v-if="state.selectItem == 4"
          @unmount="unmount_table"
          @unmount_click="unmount_click_table"
          @clearData="
            () => {
              materialStore.clearMaterial();
            }
          "
          :searchStringPlaceholder="'Поиск по Наименованию'"
          :typeObject="revisionObject.material"
          :totalCount="state.getMaterialCount"
          :items="state.getAllMaterials"
          :title="'Материалы'"
        />

        <TableRevision
          ref="tableRevisionRef"
          :selectedItemName="state.selectedItemName"
          :typeObject="state.type_object"
        />
      </div>
    </div>
  </div>

  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal && state.type_object === 'detal'"
    :id="state.parametrs_detal"
  />

  <ModalCbed
    :id="state.open_cbed"
    :key="state.cbedModalKey"
    v-if="state.open_cbed"
  />

  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import TableRevision from '@/components/Sclad/Revision/TableRevision';
import { reactive, computed, onBeforeMount, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useScladStore } from '@/stores/sclad';
import { random } from 'lodash';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { revisionObject } from '@/utils/enum';
import { useDetalStore } from '@/stores/detal';
import TableRevisionPagination from '@/components/Sclad/Revision/TableRevisionPagination';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { useMaterialStore } from '@/stores/material';

const authStore = useAuthStore();
const scladStore = useScladStore();
const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();

const state = reactive({
  loader: false,
  arrData: ['Изделия', 'Сборки', 'Детали', 'Материалы'],
  selectItem: 0,
  sort_revision: [],
  type_object: '',
  open_cbed: null,
  cbedModalKey: null,
  detalModalKey: null,
  parametrs_detal: null,
  parametrs_product: null,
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
  getAuth: computed(() => authStore.getAuth),
  getRevisions: computed(() => scladStore.getRevisions)
});
const tableRevisionRef = ref(null);

const unmountDetalTable = async data => {
  if (!data || !state.getAuth?.id) return false;
  state.parametrs_detal = data.id;
  state.detalModalKey = random(1, 999);
};

const unmountProductTable = async data => {
  if (!data || !state.getAuth?.id) return false;
  state.parametrs_product = data.id;
  state.productModalKey = random(1, 999);
};

const unmountCbedTable = async data => {
  if (!data || !state.getAuth?.id) return false;
  state.open_cbed = data.id;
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

const unmount_table = async data => {
  if (!data || !state.getAuth?.id) return false;

  data.id_user = state.getAuth.id;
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
      state.type_object = 'product';
      break;
    case 2:
      state.type_object = 'cbed';
      break;
    case 3:
      state.type_object = 'detal';
      break;
    case 4:
      state.type_object = 'material';
      break;
    default:
      return false;
  }
  state.sort_revision = state.getRevisions.filter(
    el => el.type_object === state.type_object
  );
  state.loader = false;
};

onBeforeMount(async () => {
  await filterType(1);
  // await scladStore.fetchHistoryRevision();
  state.sort_revision = state.getRevisions.filter(
    el => el.type_object === 'product'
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
