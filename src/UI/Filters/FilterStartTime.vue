<template>
  <YBaseFilter
    v-model="model"
    class="filter-start-time"
    default-option="Все"
    title="Тип расчета:"
    is-search
    is-use-anchor
    :data-testid="props.dataTestid"
    :disabled="props.disabled"
    :is-posible-to-clear="props.isPosibleToClear"
    :options="optionsStartTime"
  />
</template>

<script setup lang="ts">
import { IOption } from '@/components/interface';
import type {
  IFilterStartTimeProps,
  WorkStartCalcTypeSelection
} from '@/UI/Filters/interface';
import { WorkStartCalcTypeFilter } from '@pksep/zod-shared';
import { computed } from 'vue';

defineOptions({
  name: 'FilterStartTime'
});

const props = withDefaults(defineProps<IFilterStartTimeProps>(), {
  dataTestid: 'FilterStartTime',
  isPosibleToClear: false
});

const model = defineModel<WorkStartCalcTypeSelection>();

const optionsStartTime = computed<IOption<WorkStartCalcTypeSelection>[]>(() => [
  {
    key: WorkStartCalcTypeFilter.all,
    value: 'Все'
  },
  {
    key: WorkStartCalcTypeFilter.automatic,
    value: 'Автоматические'
  },
  {
    key: WorkStartCalcTypeFilter.other,
    value: 'Остальные'
  },
  // У задач досок есть исполнитель, но нет привязки к оборудованию.
  ...(props.includeBoardTasks
    ? [{ key: 'board' as const, value: 'Задачи' }]
    : [])
]);
</script>

<style scoped>
.filter-start-time.select-list-yui-kit {
  width: auto;
}
</style>
