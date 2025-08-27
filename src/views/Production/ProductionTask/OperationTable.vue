<template>
  <div
    v-if="!!state.operations.length"
    class="operations"
    :data-testid="props.dataTestid"
  >
    <h3 data-testid="OperationTable-Title">{{ props.title }}</h3>
    <div class="content" data-testid="OperationTable-Block">
      <YTooltip
        v-for="item of state.operations"
        :key="item.tOperationId"
        hint="Исполнители не выбраны"
        position="top-center"
        :is-can-show="isNotSelectedUsers(item)"
      >
        <YCard
          @click="openModalOperation(item)"
          :data-testid="`OperationTable-OperationItem${item.tOperationId}`"
          :class="{
            'type-operation': true,
            'no-users': isNotSelectedUsers(item)
          }"
        >
          {{ item.full_name }} ({{ item.counts }})
        </YCard>
      </YTooltip>
    </div>
  </div>
  <div v-else class="empty-content center_block">
    Нет сформированных операций
  </div>

  <ModalOperation
    :open="!!state.selectOperation"
    :operation="state.selectOperation"
    :work-type="props.workType"
    @unmount-close="state.selectOperation = null"
    data-testid="OperationTable-ModalOperation"
  />
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue';
import ModalOperation from '@/views/Production/ProductionTask/ModalOperation';
import { IOperationTableProps } from './interfaces/operation-table';
import { useUsersStore } from '@/stores/users';

const usersStore = useUsersStore();

const props = withDefaults(defineProps<IOperationTableProps>(), {});

const state = reactive({
  selectOperation: null,
  operations: computed(() => props.operations)
});

const openModalOperation = async operation => {
  state.selectOperation = operation;
};

const isNotSelectedUsers = (operation: any): boolean => {
  const findNonSelectedUsers = operation.productionOperatioins.find(
    el => !el.selectedUsers.length
  );
  return findNonSelectedUsers ? true : false;
};

watch(
  () => props.operations.length,
  async () => {
    state.operations.forEach(operation => {
      usersStore
        .getUsersByTypeOperation(operation.tOperationId)
        .then(result => {
          if (result.length === 1) {
            operation.productionOperatioins[0].selectedUsers = result.map(
              user => user.id
            );
          }
        });
    });
  },
  { deep: true }
);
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

.operations {
  & h3 {
    font-weight: 400;
    font-size: 18px;
    line-height: 100%;
    letter-spacing: 0;
    margin: 0;
  }

  & .content {
    margin-top: 15px;
    display: grid;
    gap: 10px 15px;
    grid-template-columns: repeat(3, 1fr);

    & .type-operation {
      margin: 0;
      box-shadow: none;
      background-color: var(--blue15);
      width: 250px;
      height: 75px;
      text-align: center;
      font-weight: 400;
      font-size: 14px;
      line-height: 18px;

      &.no-users {
        background-color: var(--red3);
      }
    }
  }
}
</style>
