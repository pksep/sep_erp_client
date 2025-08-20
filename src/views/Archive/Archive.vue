<template>
  <div data-testid="Archive-Container">
    <h3 data-testid="Archive-Title">Архив</h3>

    <div class="main" data-testid="Archive-Main">
      <div data-testid="Archive-MiniNavigationContainer">
        <MiniNavigation
          @unmount="filterType"
          :arrData="state.arrData"
          :pos="'y'"
          :default_item="false"
          :default-index="state.selectItem - 1"
          data-testid="Archive-MiniNavigation"
        />
      </div>
      <div class="table_content">
        <TableIzd v-if="state.selectItem == 1" />
        <TableCbed v-if="state.selectItem == 2" />
        <TableDetal v-if="state.selectItem == 3" />
        <TableMaterial v-if="state.selectItem == 4" />
        <TableUser v-if="state.selectItem == 5" />
        <TableInstument v-if="state.selectItem == 6" />
        <TableEquipment v-if="state.selectItem == 7" />
        <TableInventary v-if="state.selectItem == 8" />
        <TableFile v-if="state.selectItem == 9" />
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="Archive-Loader" />
</template>
<script setup lang="ts">
import TableIzd from '@/components/Archive/TableIzd';
import TableFile from '@/components/Archive/TableFile';
import TableUser from '@/components/Archive/TableUser';
import TableCbed from '@/components/Archive/TableCbed';
import TableDetal from '@/components/Archive/TableDetal';
import TableMaterial from '@/components/Archive/TableMaterial';
import TableInstument from '@/components/Archive/TableInstument';
import TableEquipment from '@/components/Archive/TableEquipment';
import TableInventary from '@/components/Archive/TableInventary';
import { onMounted, reactive, onBeforeMount } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useUsersStore } from '@/stores/users';
import Loader from '@/UI/Loader.vue';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const state = reactive({
  loader: false,
  arrData: [
    'Изделия',
    'Сборки',
    'Детали',
    'Материалы',
    'Пользователи',
    'Инстумент и Оснастка',
    'Оборудование',
    'Техника и Инвентарь',
    'Файлы'
  ],
  selectItem: 1
});

onMounted(() => {
  const searchParams = new URLSearchParams(window.location.search);
  const type = searchParams.get('type');

  switch (type) {
    case ActionEntityTypes.product:
      filterType(1);
      break;
    case ActionEntityTypes.cbed:
      filterType(2);
      break;
    case ActionEntityTypes.detal:
      filterType(3);
      break;
    case ActionEntityTypes.material:
      filterType(4);
      break;
  }
});

const filterType = async number => {
  state.selectItem = number;
  const searchParams = new URLSearchParams(window.location.search);
  const searchString = searchParams.get('q') || '';

  state.loader = true;
  switch (state.selectItem) {
    case 1:
      await productStore.getAllProductArchive({ searchString });
      break;
    case 2:
      await cbedStore.getAllCbedArchive({ searchString });
      break;
    case 3:
      await detalStore.getAllDetalsArchive({ searchString });
      break;
    case 4:
      await materialStore.fetchGetArchiveMaterials({ searchString });
      break;
    case 5:
      await usersStore.getAllUsersArchive({ searchString });
      break;
    case 6:
      await instrumentStore.getAllNameInstrumentArchive({ searchString });
      break;
    case 7:
      await equipmentStore.fetchAllEquipmentArchive({ searchString });
      break;
    case 8:
      await inventaryStore.fetchAllNameInventaryArchive({ searchString });
      break;
  }
  state.loader = false;
};

onBeforeMount(async () => {
  await filterType(state.selectItem);
});
</script>

<style scoped>
.table_content {
  margin-left: 30px;
  width: 80%;
  height: 700px;
  overflow: auto;
  display: block;
}
.table_content table {
  width: 80%;
}
.main {
  display: flex;
}
</style>
