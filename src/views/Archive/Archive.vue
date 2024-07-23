<template>
  <div>
    <h3>Архив</h3>

    <div class="main">
      <div>
        <MiniNavigation
          @unmount="filterType"
          :arrData="state.arrData"
          :pos="'y'"
          :default_item="false"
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
        <TableProvider v-if="state.selectItem == 9" />
        <TableBuyer v-if="state.selectItem == 10" />
        <TableFile v-if="state.selectItem == 11" />
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import TableIzd from '@/components/Archive/TableIzd';
import TableFile from '@/components/Archive/TableFile';
import TableUser from '@/components/Archive/TableUser';
import TableCbed from '@/components/Archive/TableCbed';
import TableDetal from '@/components/Archive/TableDetal';
import TableBuyer from '@/components/Archive/TableBuyer';
import TableMaterial from '@/components/Archive/TableMaterial';
import TableProvider from '@/components/Archive/TableProvider';
import TableInstument from '@/components/Archive/TableInstument';
import TableEquipment from '@/components/Archive/TableEquipment';
import TableInventary from '@/components/Archive/TableInventary';
import { reactive } from 'vue';
import { useBuyerStore } from '@/stores/buyer';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useUsersStore } from '@/stores/users';
import { useProvidersStore } from '@/stores/providers';

const providerStore = useProvidersStore();
const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const buyerStore = useBuyerStore();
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
    'Поставщики',
    'Покупатели',
    'Файлы'
  ],
  selectItem: 0
});

const filterType = async number => {
  state.selectItem = number;

  state.loader = true;
  switch (state.selectItem) {
    case 1:
      await productStore.getAllProductArchive();
      break;
    case 2:
      await cbedStore.getAllCbedArchive();
      break;
    case 3:
      await detalStore.getAllDetalsArchive();
      break;
    case 4:
      await materialStore.fetchGetArchiveMaterials();
      break;
    case 5:
      await usersStore.getAllUsersArchive();
      break;
    case 6:
      await instrumentStore.getAllNameInstrumentArchive();
      break;
    case 7:
      await equipmentStore.fetchAllEquipmentArchive();
      break;
    case 8:
      await inventaryStore.fetchAllNameInventaryArchive();
      break;
    case 9:
      await providerStore.fetchGetProvidersArchive();
      break;
    case 10:
      await buyerStore.fetchAllBuyersArchive();
      break;
  }
  state.loader = false;
};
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
