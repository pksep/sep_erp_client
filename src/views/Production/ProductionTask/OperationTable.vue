<template>
  <div
    v-if="!!state.operations.length"
    class="operations"
    :data-testid="props.dataTestid"
  >
    <h3 data-testid="OperationTable-Title">{{ props.title }}</h3>
    <div class="block" data-testid="OperationTable-Block">
      <div
        v-for="item of state.operations"
        :key="item.tOperationId"
        @click="openModalOperation(item)"
        :class="{ 'type-operation': true, del: isNotSelectedUsers(item) }"
        :data-testid="`OperationTable-OperationItem${item.tOperationId}`"
      >
        <p data-testid="OperationTable-OperationName">
          {{ item.full_name }} ({{ item.counts }})
        </p>
        <p data-testid="OperationTable-OperationDescription">
          <span
            class="del-descriptions"
            v-if="isNotSelectedUsers(item)"
            style="background: #c02626ab"
            data-testid="OperationTable-OperationDescriptionSpan"
          >
            !Исполнители не выбраны
          </span>
        </p>
      </div>
    </div>
  </div>
  <div v-else class="empty-content center_block">
    Нет сформированных операций
  </div>
  <ModalOperation
    v-if="state.selectOperation"
    :operation="state.selectOperation"
    :work-type="props.workType"
    :key="state.keyModalOperation"
    :data-testid="`OperationTable-ModalOperation${state.keyModalOperation}`"
  />
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import ModalOperation from '@/views/Production/ProductionTask/ModalOperation';
import { IOperationTableProps } from './interfaces/operation-table';

const props = withDefaults(defineProps<IOperationTableProps>(), {});

const state = reactive({
  selectOperation: null,
  keyModalOperation: null,
  operations: computed(() => props.operations)
});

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
.empty-content {
  font-weight: 400;
  font-size: 18px;
  line-height: 100%;
  letter-spacing: 0;
  color: var(--black3);
  width: 100%;
  height: 100%;
}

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
  position: relative;
  flex-direction: column;
}

.type-operation p {
  margin: 0px;
  padding: 0px;
}

.del-icon {
  position: absolute;
  top: 2px;
  right: 2px;
}
</style>
