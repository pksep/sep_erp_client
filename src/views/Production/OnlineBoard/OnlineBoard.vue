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
import OperationTable from './OperationTable';
import BoardFilters from './BoardFilters';
import { useStore } from 'vuex';
import { computed, reactive } from 'vue';

const store = useStore();

const state = reactive({
  keyOperationTable: crypto.randomUUID(),
  getOnlineBoardItems: computed(() => store.getters.getOnlineBoardItems)
});

await store.dispatch('fetchOnlineBoardItems');

const unmountRefreshFilter = async filters => {
  await store.dispatch('fetchOnlineBoardItems', {
    type: filters?.productionWorkType || 'metall'
  });

  state.keyOperationTable = crypto.randomUUID();
};
</script>

<style scoped>
.main {
  width: 1400px;
}
</style>
