<template>
  <div
    class="body-equipment-by-production-task"
    :data-testid
    id="body-equipment-by-production-task"
  >
    <div
      class="body-equipment-by-production-task__table-wrapper"
      :data-testid="`${dataTestid}-TableWrapper`"
    >
      <div v-if="state.loader" class="body-user-by-production-task__wrapper">
        <YLoader />
      </div>

      <TableEquipmentByProductionTask
        v-else
        class="body-equipment-by-production-task__table"
        :data-testid="`${dataTestid}-TableWrapper-Table`"
        :items="stateTable.items"
        :order-type="stateTable.orderType"
        @unmount-select-equipment="unmountSelectEquipment"
      />
    </div>

    <YButton
      class="body-equipment-by-production-task__button"
      size="small"
      :data-testid="`${dataTestid}-ButtonPrint`"
      @click="handlePrint"
    >
      <template #left-icon>
        <YIcon
          class="body-equipment-by-production-task__icon"
          name="printer"
          width="16"
          height="16"
          :data-testid="`${dataTestid}-ButtonPrint-Icon`"
        />
      </template>

      <template #default> Печать </template>
    </YButton>

    <div
      v-if="!state.loader"
      class="body-equipment-by-production-task__block"
      :data-testid="`${dataTestid}-Block`"
      v-if="stateTasks.items.length && !state.loader"
    >
      <div
        class="body-equipment-by-production-task__title"
        :data-testid="`${dataTestid}-Block-Title`"
      >
        Производственные задания по оборудованию
      </div>

      <TableTaskByEntity
        class="body-equipment-by-production-task__table"
        :data-testid="`${dataTestid}-Block-Table`"
        :items="stateTasks.items"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import TableEquipmentByProductionTask from '@/components/Production/TableEquipmentByProductionTask.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { reactive } from 'vue';
import useTableEquipmentByProductionTask from '@/components/Production/extensions/use-table-equipment-by-production-task';
import TableTaskByEntity from '@/components/Production/TableTaskByEntity.vue';
import useTableTaskByEquipment from '@/components/Production/extensions/use-table-task-by-equipment';

defineOptions({
  name: 'BodyEquipmentByProductionTask'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'BodyEquipmentByProductionTask'
});

const { state: stateTable, handlePrint } = useTableEquipmentByProductionTask({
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
  fetchTasks: fetchTasksByEquipment,
  state: stateTasks,
  clearPagination
} = useTableTaskByEquipment({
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

const unmountSelectEquipment = async (id: number): Promise<void> => {
  clearPagination();
  stateTasks.responsibleEquipmentIds = [id];
  await fetchTasksByEquipment();
};
</script>

<style scoped>
.body-equipment-by-production-task,
.body-equipment-by-production-task__table-wrapper,
.body-equipment-by-production-task__block {
  display: flex;
  flex-direction: column;
}

.body-equipment-by-production-task {
  gap: 15px;
}

.body-equipment-by-production-task__table-wrapper {
  gap: 10px;
}

.body-equipment-by-production-task .body-equipment-by-production-task__switch {
  align-self: flex-start;
  background-color: var(--blue15);
}

.body-equipment-by-production-task__table {
  width: 100%;
  max-height: var(--max-height-table, 400px);
}

.body-equipment-by-production-task__button {
  align-self: flex-end;
}

.body-equipment-by-production-task__block {
  gap: 15px;
}

.body-equipment-by-production-task__title {
  color: var(--black);
  font-size: 18px;
}
</style>
