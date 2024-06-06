<template>
  <div>
    <h3>Производственные задания</h3>
    <div>
      <button class="btn-control">
        <button
          @click="$router.push('create-production-task')"
          class="btn btn-add"
        >
          Создание производственного задания
        </button>
      </button>
    </div>
    <TaskTable />
  </div>
</template>

<script setup>
import TaskTable from './TaskTable';
</script>

<style scoped>
.btn-control {
  height: auto;
}
.btn-control > button {
  margin-top: 0px;
}
</style>
