<template>
  <div
    id="body-user-by-production-task"
    class="body-user-by-production-task body-user-by-production-task__export-layout"
    :data-testid
  >
    <YSwitch
      class="body-user-by-production-task__switch"
      data-tour-id="UserTask-Switch"
      theme="contrast"
      :data-testid="`${dataTestid}-TableWrapper-Switch`"
      :items="switchTypes"
      @change="handleSwitch"
    />

    <div
      class="body-user-by-production-task__table-wrapper"
      :data-testid="`${dataTestid}-TableWrapper`"
    >
      <!-- Загрузчик занимает тот же размер, что и таблица: кнопка не смещается. -->
      <div
        v-if="state.loader"
        aria-label="Загрузка таблицы"
        class="body-user-by-production-task__table body-user-by-production-task__table_loading"
        role="status"
      >
        <YLoader />
      </div>

      <TableUserByProductionTask
        v-else
        class="body-user-by-production-task__table"
        :data-testid="`${dataTestid}-TableWrapper-Table`"
        :is-fetch-error="stateTable.isFetchError"
        :items="stateTable.items"
        :order-type="stateTable.orderType"
        :selected-columns="selectedExcelColumns"
        @unmount-refresh="fetchUsersByProductionTask"
        @unmount-select-user="unmountSelectUser"
      />

      <div class="body-user-by-production-task__export-actions no-print">
        <HtmlTablePrintControl
          button-size="small"
          class="body-user-by-production-task__button"
          data-tour-id="UserTask-Print"
          print-target="#body-user-by-production-task"
          selection-key="components/Production/BodyUserByProductionTask:print"
          right-modal
          :column-definitions="
            ProductionUserSummaryExcelExportColumnDefinitions
          "
          :data-testid="`${dataTestid}-ButtonPrint`"
          :disabled="state.loader || stateTable.isFetchError"
          :print-action="handlePrint"
        />

        <TableExcelExportControl
          data-tour-id="UserTask-ExcelExport"
          disabled-reason="Дождитесь загрузки таблицы"
          selection-key="components/Production/BodyUserByProductionTask:excel"
          right-modal
          :column-definitions="
            ProductionUserSummaryExcelExportColumnDefinitions
          "
          :create-request="createExcelExportRequest"
          :data-testid="`${dataTestid}-ExcelExport`"
          :disabled="state.loader || stateTable.isFetchError"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </div>

    <div
      class="body-user-by-production-task__block"
      :data-testid="`${dataTestid}-Block`"
    >
      <div
        v-if="stateTasks.items.length || stateTasks.isFetchError"
        class="body-user-by-production-task__title"
        :data-testid="`${dataTestid}-Block-Title`"
      >
        Производственные задания по исполнителю
      </div>

      <div
        v-if="state.userLoader"
        class="body-user-by-production-task__wrapper"
      >
        <YLoader />
      </div>

      <TableTaskByEntity
        v-else-if="stateTasks.items.length || stateTasks.isFetchError"
        class="body-user-by-production-task__table"
        data-tour-id="UserTask-ProductionTasks"
        :data-testid="`${dataTestid}-Block-Table`"
        :is-fetch-error="stateTasks.isFetchError"
        :items="stateTasks.items"
        @unmount-refresh="fetchTasksByUser"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { ProductionUserSummaryExcelExportColumnDefinitions } from '@pksep/zod-shared';
import useTableTaskByUser from '@/components/Production/extensions/use-table-task-by-user';
import useTableUserByProductionTask from '@/components/Production/extensions/use-table-user-by-production-task';
import TableTaskByEntity from '@/components/Production/TableTaskByEntity.vue';
import TableUserByProductionTask from '@/components/Production/TableUserByProductionTask.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumSubdivision } from '@pksep/zod-shared';
import { reactive, ref } from 'vue';

defineOptions({
  name: 'BodyUserByProductionTask'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'BodyUserByProductionTask'
});

const {
  unmountSwitch,
  switchTypes,
  state: stateTable,
  createExcelExportRequest,
  handlePrint,
  fetchTasks: fetchUsersByProductionTask
} = useTableUserByProductionTask({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          const res = await calle();

          return res;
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
          state.userLoader = true;
          return await calle();
        } finally {
          state.userLoader = false;
        }
      };
    }
  }
});

const selectedExcelColumns = ref<Set<string>>(new Set());

const state = reactive<{
  loader: boolean;
  userLoader: boolean;
}>({
  loader: false,
  userLoader: false
});

const unmountSelectUser = async (id: number): Promise<void> => {
  clearPagination();
  stateTasks.responsibleUserIds = [id];
  await fetchTasksByUser();
};

const handleSwitch = (item: ISwitchEmitItem<EnumSubdivision>): void => {
  unmountSwitch(item);
  stateTasks.items = [];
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
  width: fit-content;
  max-width: 100%;
}

.body-user-by-production-task__table {
  width: 100%;
  max-height: var(--max-height-table, 400px);
}

.body-user-by-production-task__button {
  align-self: flex-end;
}

.body-user-by-production-task__block {
  gap: 15px;
}

.body-user-by-production-task__title {
  font-size: 18px;
}

.body-user-by-production-task__export-layout {
  position: relative;
  min-width: 0;
}
.body-user-by-production-task__table-wrapper
  > .body-user-by-production-task__table {
  min-height: 280px;
  height: var(--max-height-table, 400px);
}
.body-user-by-production-task__table_loading {
  display: grid;
  place-items: center;
}
.body-user-by-production-task__export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 32px;
}
</style>
