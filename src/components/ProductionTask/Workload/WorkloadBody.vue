<template>
  <div class="workload-body" data-tour-id="WorkloadBody" :data-testid>
    <div class="workload-body__filters">
      <YSwitch
        class="workload-body__switch"
        data-tour-id="Workload-Switch"
        theme="contrast"
        :data-testid="`${dataTestid}-Switch`"
        :disabled="state.loader"
        :items="types"
        @change="handleSwitch"
      />

      <FilterSubdivision
        v-model="state.subdivision"
        class="workload-body__filter"
        data-tour-id="Workload-Subdivision"
        :disabled="state.loader"
        @change="handleChangeSubdivision"
      />

      <FilterTypeOperation
        v-model="state.typeOperationId"
        class="workload-body__filter"
        data-tour-id="Workload-TypeOperation"
        :data-testid="`${dataTestid}-TypeOperation`"
        :disabled="state.loader"
        @change="refreshWorkload"
        @loaded="typeOperations = $event"
      />

      <YCalendar
        class="workload-body__calendar"
        data-tour-id="Workload-Calendar"
        is-range
        :data-testid="`${dataTestid}-Calendar`"
        :disabled="state.loader"
        :min-date="today"
        :range="state.range"
        @change="handleChangeRange"
      />
    </div>

    <div
      v-if="stateTable.isBoardUnavailable && !stateTable.isFetchError"
      class="workload-body__board-warning"
      role="status"
      :data-testid="`${dataTestid}-BoardWarning`"
    >
      <span>
        Загрузка по ПЗ доступна. Задачи доски загружены не полностью.
      </span>
      <YButton
        :data-testid="`${dataTestid}-RetryBoard`"
        :disabled="state.loader || stateTable.isPaginating"
        @click="refreshWorkload"
      >
        Повторить загрузку
      </YButton>
    </div>

    <WorkloadTable
      class="workload-body__table"
      :data-testid="`${dataTestid}-WorkloadTable`"
      :dates="stateTable.dates"
      :has-more-dates="stateTable.hasMoreDates"
      :is-fetch-error="stateTable.isFetchError"
      :is-loading="state.loader"
      :is-paginating="stateTable.isPaginating"
      :is-pagination-error="stateTable.isPaginationError"
      :items="sortedItems"
      :pending-dates="stateTable.pendingDates"
      :search-value="searchValue"
      :type="state.type"
      :type-operations="typeOperations"
      @unmount-create-task="openTaskModal"
      @unmount-paginate="fetchNextDays"
      @unmount-refresh="refreshWorkload"
      @unmount-search="searchValue = $event"
      @workday-updated="refreshWorkloadInBackground"
    />

    <!-- Полное размонтирование освобождает блокировку прокрутки YUI. -->
    <ModalTask
      draft-kind="task"
      :data-testid="`${dataTestid}-CreateTaskModal`"
      :initial-assignee-ids="initialAssigneeIds"
      :initial-location="initialTaskLocation"
      :is-saving="isTaskSaving"
      :open="isTaskModalOpen"
      :project-member-id="initialAssigneeIds[0] ?? null"
      :users="taskUsers"
      @unmount-close="closeTaskModal"
      @unmount-save="createTask"
    />
  </div>
</template>

<script setup lang="ts">
import useWorkloadTable from '@/components/ProductionTask/Workload/extension/use-workload-table';
import { completedProductionRecalculation } from '@/extensions/use-production-recalculation-notification';
import { normalizeWorkloadRange } from '@/components/ProductionTask/Workload/extension/workload-range';
import {
  readWorkloadRange,
  rememberWorkloadRange
} from '@/components/ProductionTask/Workload/extension/workload-range-storage';
import useWorkloadTaskCreation from './extension/use-workload-task-creation';
import {
  IWorkloadBodyState,
  IWorkloadItem
} from '@/components/ProductionTask/Workload/interface';
import WorkloadTable from '@/components/ProductionTask/Workload/WorkloadTable.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useSwitch from '@/extensions/use-switch';
import FilterSubdivision from '@/UI/Filters/FilterSubdivision.vue';
import FilterTypeOperation from '@/UI/Filters/FilterTypeOperation.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumSubdivision, StockOrderType } from '@pksep/zod-shared';
import type { ModelTypeOperation } from '@pksep/zod-shared';
import type { IRangeForDatePicker } from '@pksep/yui';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue';

const ModalTask = defineAsyncComponent(
  () => import('@/views/TaskBoard/ModalTask.vue')
);

defineOptions({
  name: 'WorkloadBody'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'WorkloadBody'
});

const {
  fetchWorkload,
  fetchNextDays,
  state: stateTable
} = useWorkloadTable({
  // В режиме исполнителей задачи скрытых проектов не добавляют строки и часы.
  onlyProductionProjects: true
});

const { types, handleSwitch: getType } = useSwitch([
  {
    label: 'По оборудованию',
    value: StockOrderType.metall
  },

  {
    label: 'По исполнителю',
    value: StockOrderType.ass
  }
]);

const today = new Date();
today.setHours(0, 0, 0, 0);

const state = reactive<IWorkloadBodyState>({
  type: StockOrderType.metall,
  loader: true,
  subdivision: null,
  typeOperationId: '',
  range: readWorkloadRange()
});

let loadRevision = 0;

/** Загружает таблицу с выбранными фильтрами и управляет полноэкранным Loader. */
const loadWorkload = async (preservePosition = false): Promise<void> => {
  const revision = ++loadRevision;

  // При фоновом обновлении готовые строки остаются видимыми до ответа.
  state.loader = !preservePosition;

  try {
    await fetchWorkload(
      state.type,
      state.subdivision,
      state.typeOperationId === '' ? null : Number(state.typeOperationId),
      state.range,
      preservePosition
        ? new Set([...stateTable.dates, ...stateTable.pendingDates]).size
        : undefined,
      preservePosition
    );
  } finally {
    // Ошибка и устаревший ответ не оставляют экран заблокированным.
    if (revision === loadRevision) state.loader = false;
  }
};

const searchValue = ref('');
const typeOperations = ref<ModelTypeOperation[]>([]);

/** Сортирует оборудование и исполнителей по видимому названию. */
const sortedItems = computed<IWorkloadItem[]>((): IWorkloadItem[] => {
  // Копия массива сохраняет исходные данные и порядок операций внутри групп.
  return [...stateTable.items].sort((left, right): number =>
    left.executer.label.localeCompare(right.executer.label, 'ru')
  );
});

/** Переключает режим загрузки оборудования и исполнителей. */
const handleSwitch = (value: ISwitchEmitItem<StockOrderType>): void => {
  // Сброс фильтров и запрос выполняются общим наблюдателем режима.
  state.type = getType(value);
};

/** Применяет подразделение вместе с текущим типом операции. */
const handleChangeSubdivision = async (
  value: EnumSubdivision | ''
): Promise<void> => {
  // Пустой выбор по-прежнему снимает ограничение подразделения на сервере.
  if (value === '') {
    state.subdivision = null;
  }

  await refreshWorkload();
};

/**
 * Повторяет запрос таблицы загрузки со всеми текущими фильтрами.
 */
const refreshWorkload = async (): Promise<void> => {
  // Используем сохраненные значения фильтров только этой таблицы.
  await loadWorkload();
};

/** Обновляет показатели после пересчёта, сохраняя строки и открытые дни. */
const refreshWorkloadInBackground = async (): Promise<void> => {
  // Готовые строки остаются на экране до завершения фонового запроса.
  await loadWorkload(true);
};

const {
  isTaskModalOpen,
  isTaskSaving,
  initialTaskLocation,
  initialAssigneeIds,
  taskUsers,
  openTaskModal,
  closeTaskModal,
  createTask
} = useWorkloadTaskCreation(refreshWorkloadInBackground);

/** Применяет и запоминает период для следующего открытия таблицы. */
const handleChangeRange = async (
  value: Date | IRangeForDatePicker | null
): Promise<void> => {
  // Общий календарь имеет также режим одной даты; здесь принимаем только диапазон.
  if (value instanceof Date) return;

  state.range = normalizeWorkloadRange(value ?? { start: null, end: null });
  rememberWorkloadRange(state.range);
  await refreshWorkload();
};

watch(
  () => state.type,
  () => {
    // При смене режима начинаем с полной выборки ресурсов нового режима.
    state.subdivision = null;
    state.typeOperationId = '';
    void refreshWorkload();
  }
);

onMounted(refreshWorkload);

// В том числе после переноса в другой вкладке сохраняем уже открытые дни и фильтры.
watch(completedProductionRecalculation, async (): Promise<void> => {
  await loadWorkload(true);
});
</script>

<style scoped>
.workload-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.workload-body__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.workload-body__switch {
  width: max-content;
}

.workload-body__board-warning {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border: 1px solid var(--status-warning);
  border-radius: 8px;
}

.workload-body__filter {
  --filter-padding: 7px 10px;
  --width: auto;
}

/* Очистка даты сохраняет компактный размер внутри общей рамки высотой 44px. */
.workload-body__filters
  :deep(.workload-body__calendar .date-picker-close-yui-kit) {
  width: 24px;
  height: 24px;
  min-width: 24px;
  min-height: 24px;
  padding: 0;
}
</style>
