<template>
  <div>
    <h3>Результаты работы</h3>
    <div class="type-issue">
      <span>По сотрудникам</span>
      <span>По оборудованию</span>
    </div>

    <TableResultWorkers
      v-if="!state.loader"
      :metall="state.getMetaloworkings"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import { useStore } from 'vuex';
import TableResultWorkers from '@/components/ResultWork/Table';
import { computed, onMounted, reactive } from 'vue';

const store = useStore();
const state = reactive({
  loader: true,
  getMetaloworkings: computed(() => store.getters.getMetaloworkings)
});

onMounted(async () => {
  state.loader = true;
  await store.dispatch('fetchResultWorkMetall');
  state.loader = false;
});
</script>
<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
.block * {
  margin-left: 5px;
}
.block input {
  width: 90px;
}
</style>
