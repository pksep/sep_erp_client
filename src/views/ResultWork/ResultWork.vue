<template>
  <div>
    <h3>Результаты работы</h3>
    <div class="type-issue">
      <span>По сотрудникам</span>
      <span>По оборудованию</span>
    </div>

    <TableResultWorkers v-if="!state.loader" />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import TableResultWorkers from '@/components/ResultWork/Table';
import { reactive } from 'vue';

const state = reactive({
  loader: false,
  responsibleUserId: null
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
