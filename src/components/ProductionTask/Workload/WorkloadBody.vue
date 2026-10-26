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

      <Chip
        v-model="state.isAlphabeticalSort"
        class="workload-body__sort"
        data-testid="WorkloadBody-AlphabeticalSort"
        name="workloadAlphabeticalSort"
        :value="true"
      >
        Сортировка по алфавиту
      </Chip>
    </div>

    <WorkloadTable
      class="workload-body__table"
      :data-testid="`${dataTestid}-WorkloadTable`"
      :is-fetch-error="stateTable.isFetchError"
      :is-loading="state.loader"
      :items="sortedItems"
      :type="state.type"
      @unmount-refresh="refreshWorkload"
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
import Chip from '@/UI/Chips/Chip.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumSubdivision, StockOrderType } from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'WorkloadBody'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'WorkloadBody'
});

const { fetchWorkload, state: stateTable } = useWorkloadTable({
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
  isAlphabeticalSort: false
});

/** Сортирует группы по видимому названию, сохраняя ответ API без изменений. */
const sortedItems = computed<IWorkloadItem[]>((): IWorkloadItem[] => {
  // Выключенный chip сохраняет прежний порядок оборудования и исполнителей.
  if (!state.isAlphabeticalSort) return stateTable.items;

  // Копия массива не меняет исходные данные и порядок операций внутри групп.
  return [...stateTable.items].sort((left, right): number =>
    left.executer.label.localeCompare(right.executer.label, 'ru')
  );
});

const isDisabledSubdivision = computed(
  () => state.type === StockOrderType.metall || state.loader
);

const handleSwitch = (value: ISwitchEmitItem<StockOrderType>) => {
  state.type = getType(value);
};

const handleChangeSubdivision = (value: EnumSubdivision | '') => {
  if (value === '') {
    state.subdivision = null;
  }

  fetchWorkload(state.type, state.subdivision);
};

/**
 * Повторяет запрос таблицы загрузки с текущими типом и подразделением.
 */
const refreshWorkload = async (): Promise<void> => {
  // Используем сохраненные значения фильтров только этой таблицы.
  await fetchWorkload(state.type, state.subdivision);
};

watch(
  () => state.type,
  () => {
    state.subdivision = null;
    fetchWorkload(state.type, state.subdivision);
  }
);

const init = async (): Promise<void> => {
  fetchWorkload(state.type, state.subdivision);
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.workload-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  min-width: 0;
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

.workload-body__filter {
  --filter-padding: 7px 10px;
  --width: auto;
}

.workload-body__sort {
  flex-shrink: 0;
  white-space: nowrap;
}
</style>
