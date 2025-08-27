<template>
  <div class="toperations" :data-testid="props.dataTestId ?? 'TOperationList'">
    <h3 v-if="props.title" data-testid="TOperationList-Title">
      {{ props.title }}
    </h3>
    <div class="block" data-testid="TOperationList-Block">
      <div
        v-for="item of state.operations"
        :key="item.tOperationId"
        data-testid="TOperationList-OperationItem"
        class="type-operation"
        @click="selectTypeOperation(item.tOperationId)"
      >
        <p data-testid="TOperationList-OperationName">
          {{ item.tOperationName }} ({{ item.count }})
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ITOperationListProps } from './interfaces/toperation-list';

const props = withDefaults(defineProps<ITOperationListProps>(), {});
const emits = defineEmits(['click']);
const router = useRouter();

const selectTypeOperation = (tOperationId: number) => {
  const query: any = {
    tOperationId
  };

  if (props.selectProductionTaskId)
    query.productionTaskIds = props.selectProductionTaskId;
  if (props.productionType)
    query.productionOperationType = props.productionType;

  router.push({
    path: '/task-by-toperation',
    query
  });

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
  background: var(--white);
}

.type-operation {
  background-color: var(--blue15);
  margin: 0;
  box-shadow: none;
  border-radius: 15px;
  font-weight: 400;
  font-size: 14px;
  line-height: 18px;
  text-align: center;
  color: var(--black3);
  height: 75px;
  max-width: 300px;
  width: 100%;
}
</style>
