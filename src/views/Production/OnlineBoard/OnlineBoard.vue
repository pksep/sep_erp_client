<template>
  <div class="main">
    <h3>Онлайн табло</h3>
    <BoardFilters @unmount="unmountRefreshFilter" />
    <OperationTable
      :items="state.getOnlineBoardItems"
      :key="state.keyOperationTable"
    />
  </div>
</template>

<script setup>
import { useStore } from 'vuex';
import { v4 as uuidv4 } from 'uuid';
import { computed, reactive } from 'vue';
import BoardFilters from './BoardFilters';
import OperationTable from './OperationTable';

const store = useStore();

const state = reactive({
  keyOperationTable: crypto.randomUUID(),
  getOnlineBoardItems: computed(() => store.getters.getOnlineBoardItems)
});

const unmountRefreshFilter = async filters => {
  await store.dispatch('fetchOnlineBoardItems', {
    workingType: filters?.productionWorkType || 'metall',
    typeOperationId: filters?.typeOperationId,
    employeId: filters?.employeId,
    searchStr: filters?.searchStr
  });

  state.keyOperationTable = uuidv4();
};

unmountRefreshFilter();
</script>

<style scoped>
.main {
  width: 1400px;
}
</style>
