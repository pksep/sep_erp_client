import { defineProps } from 'vue';
<template>
  <div class="operations">
    <h3>{{ props.title }}</h3>
    <div class="block">
      <div
        class="type-operation"
        v-for="item of props.operations"
        :key="item.tOperationId"
        @click="openModalOperation(item)"
      >
        {{ item.full_name }} ({{ item.counts }})
      </div>
    </div>
  </div>
  <ModalOperation
    :operation="state.selectOperation"
    :work-type="props.workType"
    :filter-by-ids="props.operations['uniqueEntityIds']"
    v-if="state.selectOperation"
    :key="state.keyModalOperation"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { v4 as uuidv4 } from 'uuid';

import ModalOperation from './ModalOperation.vue';
import { IOperationTableProps } from './interfaces/operation-table';

const props = withDefaults(defineProps<IOperationTableProps>(), {});

const state = reactive({
  selectOperation: null,
  keyModalOperation: null
});

const openModalOperation = operation => {
  console.log('uniqueEntityIds: ', props.operations);
  state.keyModalOperation = uuidv4();
  state.selectOperation = operation;
};
</script>

<style>
.block {
  display: flex;
  flex-wrap: wrap;
}
</style>
