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
        <div class="table_content">
          <TableIzd v-if="state.selectItem == 1" @unmount="unmount_table" />
          <TableCbed v-if="state.selectItem == 2" @unmount="unmount_table" />
          <TableDetal v-if="state.selectItem == 3" @unmount="unmount_table" />
          <TableMaterial
            v-if="state.selectItem == 4"
            @unmount="unmount_table"
          />
        </div>
        <TableRevision
          :sort_revision="state.sort_revision"
          :type_object="state.type_object"
          @unmount="unmount_keysearch"
        />
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import TableIzd from '@/components/Sclad/Revision/TableIzd';
import { showMessage } from '@/utils/';
import TableCbed from '@/components/Sclad/Revision/TableCbed';
import TableDetal from '@/components/Sclad/Revision/TableDetal';
import TableRevision from '@/components/Sclad/Revision/TableRevision';
import TableMaterial from '@/components/Sclad/Revision/TableMaterial';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useScladStore } from '@/stores/sclad';

const authStore = useAuthStore();
const scladStore = useScladStore();
const state = reactive({
  loader: false,
  arrData: ['Изделия', 'Сборки', 'Детали', 'Материалы'],
  selectItem: 0,
  sort_revision: [],
  type_object: '',
  getAuth: computed(() => authStore.getAuth),
  getRevisions: computed(() => scladStore.getRevisions)
});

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

const unmount_keysearch = str => {
  if (!str) filterType(state.selectItem + 1);

  state.sort_revision = state.sort_revision.filter(
    el =>
      el.name.toLocaleLowerCase().indexOf(str.toLocaleLowerCase()) != -1 ||
      el.articl.toLocaleLowerCase().indexOf(str.toLocaleLowerCase()) != -1
  );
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
  await scladStore.fetchRemains(state.type_object);
  state.loader = false;
};

onMounted(async () => {
  await filterType(2);
  await scladStore.fetchHistoryRevision();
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

.table_content {
  height: 700px;
  overflow: auto;
  display: block;
}

.main_container > div:last-child {
  margin-left: 50px;
  width: 600px;
  max-width: 600px;
}
</style>
