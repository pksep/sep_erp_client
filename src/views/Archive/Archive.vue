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
          data-testid="Archive-MiniNavigation"
        />
      </div>
      <div class="table_content" data-testid="Archive-TableContent">
        <TableIzd v-if="state.selectItem == 1" data-testid="Archive-TableIzd" />
        <TableCbed
          v-if="state.selectItem == 2"
          data-testid="Archive-TableCbed"
        />
        <TableDetal
          v-if="state.selectItem == 3"
          data-testid="Archive-TableDetal"
        />
        <TableMaterial
          v-if="state.selectItem == 4"
          data-testid="Archive-TableMaterial"
        />
        <TableUser
          v-if="state.selectItem == 5"
          data-testid="Archive-TableUser"
        />
        <TableInstument
          v-if="state.selectItem == 6"
          data-testid="Archive-TableInstument"
        />
        <TableEquipment
          v-if="state.selectItem == 7"
          data-testid="Archive-TableEquipment"
        />
        <TableInventary
          v-if="state.selectItem == 8"
          data-testid="Archive-TableInventary"
        />
        <TableProvider
          v-if="state.selectItem == 9"
          data-testid="Archive-TableProvider"
        />
        <TableBuyer
          v-if="state.selectItem == 10"
          data-testid="Archive-TableBuyer"
        />
        <TableFile
          v-if="state.selectItem == 11"
          data-testid="Archive-TableFile"
        />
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
      await productStore.getAllProductArchive({ searchString: '' });
      break;
    case 2:
      await cbedStore.getAllCbedArchive({ searchString: '' });
      break;
    case 3:
      await detalStore.getAllDetalsArchive({ searchString: '' });
      break;
    case 4:
      await materialStore.fetchGetArchiveMaterials({ searchString: '' });
      break;
    case 5:
      await usersStore.getAllUsersArchive({ searchString: '' });
      break;
    case 6:
      await instrumentStore.getAllNameInstrumentArchive({ searchString: '' });
      break;
    case 7:
      await equipmentStore.fetchAllEquipmentArchive({ searchString: '' });
      break;
    case 8:
      await inventaryStore.fetchAllNameInventaryArchive({ searchString: '' });
      break;
    case 9:
      await providerStore.fetchGetProvidersArchive({ searchString: '' });
      break;
    case 10:
      await buyerStore.fetchAllBuyersArchive({ searchString: '' });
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
