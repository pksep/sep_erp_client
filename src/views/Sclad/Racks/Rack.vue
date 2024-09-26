<template>
  <div>
    <h3>Стеллажи</h3>
    <PaginationTable
      :width="350"
      ref="tableRackRef"
      :items="state.allRacks"
      :count="state.allRacksCount"
      :title="'Стеллажи'"
      :type="'rack'"
      @paginationfunction="unmountPaginationFetch"
      @unmount_clear_items="clearAllRacks"
      @clickItem="clickItem"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { useRackStore } from '@/stores/rack';
import PaginationTable from '@/UI/PaginationTable';
import { reactive, computed, ref } from 'vue';

const rackStore = useRackStore();

const state = reactive({
  loader: false,
  rackModalKey: null,
  allRacks: computed(() => rackStore.allRacks),
  allRacksCount: computed(() => rackStore.allRacksCount)
});
const tableRackRef = ref(null);

const unmountPaginationFetch = async data => {
  state.loader = true;
  await rackStore.getAllRacks({ page: data.page });
  state.loader = false;
};

const clearAllRacks = () => {
  rackStore.clearRacks();
};
const clickItem = async rack => {
  if (!rack?.id) return;
  await rackStore.getOneRack(rack.id);
  state.rackModalKey = random(1, 999);
};
</script>

<style scoped>
.table-base-detal {
  float: left;
  width: 470px;
}
.main {
  width: fit-content;
}
td {
  height: 10px;
}
.scroll-table {
  height: 700px;
}
.tb-title {
  text-align: center;
}
.btn-control {
  flex-direction: column;
  align-items: flex-end;
}
.btn-control button {
  margin: 2px;
}
table {
  font-size: 14px;
}
.main_table_control {
  display: flex;
}
</style>
