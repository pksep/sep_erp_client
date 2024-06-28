<template>
  <div class="operations">
    <h3>{{ props.title }}</h3>
    <div class="block">
      <div
        v-for="item of state.operations"
        :key="item.tOperationId"
        @click="openModalOperation(item)"
        :class="{ 'type-operation': true, del: isNotSelectedUsers(item) }"
      >
        <p>{{ item.full_name }} ({{ item.counts }}) {{ item.tOperationId }}</p>
        <p>
          <span
            class="del-descriptions"
            v-if="isNotSelectedUsers(item)"
            style="background: #c02626ab"
          >
            !Исполнители не выбраны
          </span>
        </p>
      </div>
    </div>
  </div>
  <ModalOperation
    v-if="state.selectOperation"
    :operation="state.selectOperation"
    :work-type="props.workType"
    :key="state.keyModalOperation"
    @unmountResponsibleUsers="unmountResponsibleUsers"
  />
</template>

<script setup lang="ts">
import { reactive, defineEmits, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import ModalOperation from './ModalOperation.vue';
import { IOperationTableProps } from './interfaces/operation-table';

const props = withDefaults(defineProps<IOperationTableProps>(), {});
const emits = defineEmits(['unmountUpdateOperations']);

const state = reactive({
  selectOperation: null,
  keyModalOperation: null,
  operations: computed(() => props.operations)
});

const unmountResponsibleUsers = data => {
  console.log('unmountResponsibleUsers: ', data);
  emits('unmountUpdateOperations', state.operations);
};

const openModalOperation = operation => {
  state.keyModalOperation = uuidv4();
  state.selectOperation = operation;
};

const isNotSelectedUsers = (operation: any): boolean => {
  const findNonSelectedUsers = operation.productionOperatioins.find(
    el => !el.selectedUsers.length
  );
  return findNonSelectedUsers ? true : false;
};
</script>

<style scoped>
.block {
  display: flex;
  flex-wrap: wrap;
}
.del {
  background: #c02626ab;
}
.del-descriptions {
  font-size: 10px;
}

.type-operation {
  flex-direction: column;
}
.type-operation p {
  margin: 0px;
  padding: 0px;
}
</style>
