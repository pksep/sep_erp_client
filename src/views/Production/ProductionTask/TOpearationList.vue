<template>
  <div class="toperations" :data-testid="props.dataTestId ?? 'TOperationList'">
    <h3 data-testid="TOperationList-Title">{{ props.title }}</h3>
    <div class="block" data-testid="TOperationList-Block">
      <div
        v-for="item of state.operations"
        :key="item.tOperationId"
        data-testid="TOperationList-OperationItem"
        class="type-operation"
        @click="emits('click', item.tOperationId)"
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
import { ITOperationListProps } from './interfaces/toperation-list';

const props = withDefaults(defineProps<ITOperationListProps>(), {});
const emits = defineEmits(['click']);

const state = reactive({
  operations: computed(() => props.operations)
});
</script>

<style scoped>
.block {
  display: flex;
  flex-wrap: wrap;
}
</style>
