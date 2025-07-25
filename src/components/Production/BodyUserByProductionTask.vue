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
        @unmount-select-user="unmountSelectUser"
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

    <div class="body-user-by-production-task__block">
      <div class="body-user-by-production-task__title">
        Производственные задания по пользователю
      </div>

      <TableTaskByUser
        class="body-user-by-production-task__table"
        :items="stateTasks.items"
      />
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import useTableTaskByUser from '@/components/Production/extensions/use-table-task-by-user';
import useTableUserByProductionTask from '@/components/Production/extensions/use-table-user-by-production-task';
import TableTaskByUser from '@/components/Production/TableTaskByUser.vue';
import TableUserByProductionTask from '@/components/Production/TableUserByProductionTask.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'BodyUserByProductionTask'
});

const {
  unmountSwitch,
  switchTypes,
  state: stateTable
} = useTableUserByProductionTask({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const {
  fetchTasks: fetchTasksByUser,
  state: stateTasks,
  clearPagination
} = useTableTaskByUser({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

const unmountSelectUser = async (id: number): Promise<void> => {
  clearPagination();
  stateTasks.responsibleUserIds = [id];
  await fetchTasksByUser();
};
</script>

<style scoped>
.body-user-by-production-task,
.body-user-by-production-task__table-wrapper,
.body-user-by-production-task__block {
  display: flex;
  flex-direction: column;
}

.body-user-by-production-task {
  gap: 15px;
}

.body-user-by-production-task__table-wrapper {
  gap: 10px;
}

.body-user-by-production-task .body-user-by-production-task__switch {
  align-self: flex-start;
  background-color: var(--blue15);
}

.body-user-by-production-task__table {
  width: 100%;
  max-height: var(--max-height-table, 400px);
}

.body-user-by-production-task__icon {
}

.body-user-by-production-task__button {
  align-self: flex-end;
}

.body-user-by-production-task__block {
  gap: 15px;
}

.body-user-by-production-task__title {
  color: var(--black);
  font-size: 18px;
}
</style>
