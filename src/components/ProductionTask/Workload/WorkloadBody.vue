<template>
  <div class="workload-body" data-tour-id="WorkloadBody" :data-testid>
    <div class="workload-body__filters">
      <YSwitch
        class="workload-body__switch"
        data-tour-id="Workload-Switch"
        theme="contrast"
        :data-testid="`${dataTestid}-Switch`"
        :default-value="getLabelByValue(type)"
        :disabled="isLoading"
        :items="types"
        @change="handleSwitch"
      />

      <FilterSubdivision
        v-model="subdivision"
        class="workload-body__filter"
        data-tour-id="Workload-Subdivision"
        :disabled="isLoading"
      />

      <FilterTypeOperation
        v-model="typeOperationId"
        class="workload-body__filter"
        data-tour-id="Workload-TypeOperation"
        :data-testid="`${dataTestid}-TypeOperation`"
        :disabled="isLoading"
        @loaded="typeOperations = $event"
      />

      <YCalendar
        class="workload-body__calendar"
        data-tour-id="Workload-Calendar"
        is-range
        :data-testid="`${dataTestid}-Calendar`"
        :disabled="isLoading"
        :min-date="today"
        :range
        @change="handleChangeRange"
      />
    </div>

    <div
      v-if="stateTable.isBoardUnavailable"
      class="workload-body__board-warning"
      role="status"
      :data-testid="`${dataTestid}-BoardWarning`"
    >
      <span>
        Загрузка по ПЗ доступна. Задачи доски загружены не полностью.
      </span>
      <YButton
        :data-testid="`${dataTestid}-RetryBoard`"
        :disabled="isLoading || isRefreshing || stateTable.isPaginating"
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
      :is-fetch-error="
        stateTable.entityType === null && stateTable.isFetchError
      "
      :is-loading="isLoading"
      :is-paginating="stateTable.isPaginating"
      :is-pagination-error="stateTable.isPaginationError"
      :is-refresh-failed="
        stateTable.entityType !== null && stateTable.isFetchError
      "
      :is-refreshing="isRefreshing"
      :items="stateTable.items"
      :pending-dates="stateTable.pendingDates"
      :search-value="searchValue"
      :type="stateTable.entityType ?? type"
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
  readWorkloadCalendarDate,
  readWorkloadRange,
  rememberWorkloadRange
} from '@/components/ProductionTask/Workload/extension/workload-range-storage';
import useWorkloadTaskCreation from './extension/use-workload-task-creation';
import { hasWorkloadQuery } from './extension/workload-query';
import WorkloadTable from '@/components/ProductionTask/Workload/WorkloadTable.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useSwitch from '@/extensions/use-switch';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryNumber,
  getQueryString,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import FilterSubdivision from '@/UI/Filters/FilterSubdivision.vue';
import FilterTypeOperation from '@/UI/Filters/FilterTypeOperation.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { getFormatedDate } from '@/utils/date/default-date';
import {
  EnumSubdivision,
  EnumSubdivisionZod,
  StockOrderType
} from '@pksep/zod-shared';
import type { ModelTypeOperation } from '@pksep/zod-shared';
import type { IRangeForDatePicker } from '@pksep/yui';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  ref,
  shallowRef,
  watch
} from 'vue';
import { useRoute } from 'vue-router';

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

const {
  types,
  handleSwitch: getType,
  getLabelByValue
} = useSwitch([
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

const route = useRoute();
const { setQueries } = useFilters();
const isLoading = ref(true);
const isRefreshing = ref(false);

const hasQueryFilters = computed<boolean>(() => hasWorkloadQuery(route.query));

const emptyRange: IRangeForDatePicker = { start: null, end: null };
const initialRange = shallowRef(
  hasQueryFilters.value ? emptyRange : readWorkloadRange()
);

const type = computed<StockOrderType>(() =>
  getQueryString(route.query.workloadType) === StockOrderType.ass
    ? StockOrderType.ass
    : StockOrderType.metall
);

const subdivision = computed<EnumSubdivision | null>({
  get: (): EnumSubdivision | null =>
    EnumSubdivisionZod.safeParse(
      getQueryString(route.query.workloadSubdivision)
    ).data ?? null,
  set: (value): void => setQueries({ workloadSubdivision: value || undefined })
});

const typeOperationId = computed<string>({
  get: (): string => {
    const id = getQueryNumber(route.query.workloadOperation);

    return Number.isSafeInteger(id) && id > 0 ? String(id) : '';
  },
  set: (value): void => setQueries({ workloadOperation: setQueryString(value) })
});

const searchValue = computed<string>({
  get: (): string => getQueryString(route.query.workloadSearch),
  set: (value): void => setQueries({ workloadSearch: setQueryString(value) })
});

/** Период из ссылки имеет приоритет над сохранённым в этом браузере. */
const range = computed<IRangeForDatePicker>((): IRangeForDatePicker => {
  if (!hasQueryFilters.value) return initialRange.value;

  const selected = normalizeWorkloadRange({
    start: readWorkloadCalendarDate(getQueryString(route.query.workloadFrom)),
    end: readWorkloadCalendarDate(getQueryString(route.query.workloadTo))
  });

  return selected.start && selected.end && selected.start > selected.end
    ? emptyRange
    : selected;
});

let loadRevision = 0;

/** Сохраняет готовую таблицу на экране до завершения запроса с новыми фильтрами. */
const loadWorkload = async (includePendingDays = false): Promise<void> => {
  const revision = ++loadRevision;
  const hasData = stateTable.entityType !== null;

  isLoading.value = !hasData;
  isRefreshing.value = hasData;

  try {
    await fetchWorkload(
      type.value,
      subdivision.value,
      typeOperationId.value === '' ? null : Number(typeOperationId.value),
      range.value,
      includePendingDays
        ? new Set([...stateTable.dates, ...stateTable.pendingDates]).size
        : undefined,
      hasData
    );
  } finally {
    // Ошибка и устаревший ответ не оставляют экран заблокированным.
    if (revision === loadRevision) {
      isLoading.value = false;
      isRefreshing.value = false;
    }
  }
};

const typeOperations = ref<ModelTypeOperation[]>([]);

/** Переключает режим загрузки оборудования и исполнителей. */
const handleSwitch = (value: ISwitchEmitItem<StockOrderType>): void => {
  const nextType = getType(value);
  if (!nextType || nextType === type.value) return;

  // Режим и сброс зависимых фильтров записываются одним изменением адреса.
  setQueries({
    workloadType: nextType === StockOrderType.ass ? nextType : undefined,
    workloadSubdivision: undefined,
    workloadOperation: undefined
  });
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

/** Записывает календарные границы без преобразования в UTC. */
const writeRangeQuery = ({ start, end }: IRangeForDatePicker): void => {
  setQueries({
    workloadFrom: start ? getFormatedDate(start).slice(0, 10) : undefined,
    workloadTo: end ? getFormatedDate(end).slice(0, 10) : undefined
  });
};

/** Применяет период и запоминает его для обычного открытия страницы. */
const handleChangeRange = (value: Date | IRangeForDatePicker | null): void => {
  // Общий календарь имеет также режим одной даты; здесь принимаем только диапазон.
  if (value instanceof Date) return;

  const selected = normalizeWorkloadRange(value ?? emptyRange);
  rememberWorkloadRange(selected);
  writeRangeQuery(selected);
};

watch(hasQueryFilters, (hasQuery): void => {
  // После переноса старого периода в URL пустой адрес снова означает пустой календарь.
  if (hasQuery) initialRange.value = emptyRange;
});

watch(
  // Сравниваем значения дат, чтобы запись URL не повторяла запрос за тот же период.
  [
    type,
    subdivision,
    typeOperationId,
    () => range.value.start?.getTime(),
    () => range.value.end?.getTime()
  ],
  refreshWorkload
);

onMounted((): void => {
  // Сохраняем совместимость с периодом, выбранным до появления фильтров в адресе.
  if (!hasQueryFilters.value && (range.value.start || range.value.end))
    writeRangeQuery(range.value);

  void refreshWorkload();
});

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
