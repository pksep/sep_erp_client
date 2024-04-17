<template>
  <div class="main">
    <h3>Онлайн табло</h3>
    <BoardFilters />
    <OperationTable />
  </div>
</template>

<script setup>
import OperationTable from './OperationTable';
import BoardFilters from './BoardFilters';
</script>

<style scoped>
.main {
  width: 1400px;
}
</style>
