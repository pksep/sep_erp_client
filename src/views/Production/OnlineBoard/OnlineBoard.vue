<template>
  <div class="main">
    <h3>Онлайн табло</h3>
    <BoardFilters @unmount="unmountRefreshFilter" />
    <OperationTable
      :items="store.getters.getOnlineBoardItems"
      :key="keyOperationTable"
    />
  </div>
</template>

<script setup>
import OperationTable from './OperationTable';
import BoardFilters from './BoardFilters';
import { useStore } from 'vuex';
import { ref } from 'vue';
import { random } from 'lodash';

const store = useStore();
await store.dispatch('fetchOnlineBoardItems');
const keyOperationTable = ref(random(1, 999));

const unmountRefreshFilter = async filters => {
  await store.dispatch('fetchOnlineBoardItems', {
    type: filters?.productionWorkType || 'metall'
  });

  keyOperationTable.value = random(1, 999);
};
</script>

<style scoped>
.main {
  width: 1400px;
}
</style>
