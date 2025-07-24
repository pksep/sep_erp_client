<template>
  <div class="body-user-by-production-task">
    <div class="body-user-by-production-task__table-wrapper">
      <YSwitch
        :items="switchTypes"
        class="body-user-by-production-task__switch"
        @change="unmountSwitch"
      />

      <TableUserByProductionTask
        class="body-user-by-production-task__table"
        :items="stateTable.items"
      />
    </div>

    <YButton class="body-user-by-production-task__button" size="small">
      <template #left-icon>
        <YIcon
          class="body-user-by-production-task__icon"
          name="printer"
          width="16"
          height="16"
        />
      </template>

      <template #default> Печать </template>
    </YButton>
  </div>
</template>

<script setup lang="ts">
import useTableUserByProductionTask from '@/components/Production/extensions/use-table-user-by-production-task';
import TableUserByProductionTask from '@/components/Production/TableUserByProductionTask.vue';

defineOptions({
  name: 'BodyUserByProductionTask'
});

const {
  unmountSwitch,
  switchTypes,
  state: stateTable
} = useTableUserByProductionTask();
</script>

<style scoped>
.body-user-by-production-task,
.body-user-by-production-task__table-wrapper {
  display: flex;
  flex-direction: column;
}

.body-user-by-production-task {
  gap: 15px;
}

.body-user-by-production-task__table-wrapper {
  gap: 10px;
}

.body-user-by-production-task__switch {
  align-self: flex-start;
  background-color: var(--blue15);
}

.body-user-by-production-task__table {
}

.body-user-by-production-task__icon {
}

.body-user-by-production-task__button {
  align-self: flex-end;
}
</style>
