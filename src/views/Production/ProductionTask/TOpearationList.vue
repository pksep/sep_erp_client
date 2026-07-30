<template>
  <div class="toperations" :data-testid="props.dataTestid ?? 'TOperationList'">
    <div class="block" data-testid="TOperationList-Block">
      <template v-if="isLoading">
        <YSkeleton v-for="i in 6" :key="i" class="type-operation" />
      </template>

      <template v-else>
        <RouterLink
          v-for="item of state.operations"
          :key="item.tOperationId"
          class="type-operation"
          data-testid="TOperationList-OperationItem"
          data-tour-id="ProductionTask-TOperation-Item"
          :to="{
            name: nameRoute,
            query: {
              tOperationId: item.tOperationId,
              productionTaskIds: props.selectProductionTaskId,
              productionOperationType: props.productionType
            }
          }"
          @click="selectTypeOperation(item.tOperationId)"
        >
          <p data-testid="TOperationList-OperationName">
            {{ item.tOperationName }} ({{ item.count }})
          </p>
        </RouterLink>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import { ITOperationListProps } from './interfaces/toperation-list';
import { StockOrderType } from '@pksep/zod-shared';

const props = withDefaults(defineProps<ITOperationListProps>(), {});
const emits = defineEmits(['click']);

const nameRoute = computed(() => {
  let name = 'production-task-by-toperation';

  if (props.productionType === StockOrderType.metall) {
    name = 'task-by-toperation-metalloworking';
  }

  return name;
});

const selectTypeOperation = (tOperationId: number) => {
  emits('click', tOperationId);
};

const state = reactive({
  operations: computed(() => props.operations)
});
</script>

<style scoped>
.block {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px 15px;
  padding: 0;
  background: var(--surface-overlay);
}

.type-operation {
  background-color: var(--surface-input-secondary);
  margin: 0;
  box-shadow: none;
  border-radius: 15px;
  font-weight: 400;
  font-size: 14px;
  line-height: 18px;
  text-align: center;
  color: var(--text-primary);
  height: 75px;
  max-width: 300px;
  width: 100%;
}
</style>
