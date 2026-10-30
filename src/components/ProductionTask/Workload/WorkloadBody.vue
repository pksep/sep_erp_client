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
        v-if="state.type === StockOrderType.ass"
        v-model="state.subdivision"
        class="workload-body__filter"
        data-tour-id="Workload-Subdivision"
        :disabled="isDisabledSubdivision"
        @change="handleChangeSubdivision"
      />

      <FilterTypeOperation
        v-model="state.typeOperationId"
        class="workload-body__filter"
        data-tour-id="Workload-TypeOperation"
        :data-testid="`${dataTestid}-TypeOperation`"
        :disabled="state.loader"
        @change="refreshWorkload"
      />
    </div>

    <WorkloadTable
      class="workload-body__table"
      :data-testid="`${dataTestid}-WorkloadTable`"
      :dates="stateTable.dates"
      :is-fetch-error="stateTable.isFetchError"
      :is-loading="state.loader"
      :is-paginating="stateTable.isPaginating"
      :is-pagination-error="stateTable.isPaginationError"
      :items="sortedItems"
      :pending-dates="stateTable.pendingDates"
      :search-value="searchValue"
      :type="state.type"
      @unmount-paginate="fetchNextDays"
      @unmount-refresh="refreshWorkload"
      @unmount-search="searchValue = $event"
    />
  </div>
</template>

<script setup lang="ts">
import useWorkloadTable from '@/components/ProductionTask/Workload/extension/use-workload-table';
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
import { computed, onMounted, reactive, ref, watch } from 'vue';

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

const state = reactive<IWorkloadBodyState>({
  type: StockOrderType.metall,
  loader: true,
  subdivision: null,
  typeOperationId: ''
});

const searchValue = ref('');

/** Сортирует оборудование и исполнителей по видимому названию. */
const sortedItems = computed<IWorkloadItem[]>((): IWorkloadItem[] => {
  // Копия массива сохраняет исходные данные и порядок операций внутри групп.
  return [...stateTable.items].sort((left, right): number =>
    left.executer.label.localeCompare(right.executer.label, 'ru')
  );
});

const isDisabledSubdivision = computed(
  () => state.type === StockOrderType.metall || state.loader
);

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
  await fetchWorkload(
    state.type,
    state.subdivision,
    state.typeOperationId === '' ? null : Number(state.typeOperationId)
  );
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
</script>

<style scoped>
.workload-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.workload-body__filters {
  display: flex;
  gap: 10px;
  align-items: center;
}

.workload-body__switch {
  width: max-content;
}

.workload-body__filter {
  --filter-padding: 7px 10px;
}
</style>
