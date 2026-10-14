<template>
  <div
    v-if="!!state.operations.length"
    class="operations"
    :data-testid="props.dataTestid"
  >
    <h3 v-if="!props.inModal" data-testid="OperationTable-Title">
      {{ props.title }}
    </h3>
    <div class="content" data-testid="OperationTable-Block">
      <YTooltip
        v-for="item of state.operations"
        :key="item.tOperationId"
        hint="Исполнители не выбраны"
        position="top-center"
        :is-can-show="isNotSelectedUsers(item)"
      >
        <YCard
          :class="{
            'type-operation': true,
            'no-users': isNotSelectedUsers(item),
            'in-modal': props.inModal
          }"
          :data-testid="`OperationTable-OperationItem${item.tOperationId}`"
          @click="openModalOperation(item)"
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
    data-testid="OperationTable-ModalOperation"
    :open="!!state.selectOperation"
    :operation="state.selectOperation"
    :operations="state.operations"
    :qualified-users-only="props.qualifiedUsersOnly"
    :refresh-operations="
      props.refreshOperations ? refreshSelectedOperation : undefined
    "
    :work-type="props.workType"
    @unmount-close="state.selectOperation = null"
  />
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import ModalOperation from '@/views/Production/ProductionTask/ModalOperation';
import { IOperationTableProps } from './interfaces/operation-table';
import type { IUniqueOperation } from './CreateProductionTask/interfaces/production-task-extenstions';

const props = withDefaults(defineProps<IOperationTableProps>(), {});

const state = reactive({
  selectOperation: null as IUniqueOperation | null,
  operations: computed(() => props.operations)
});

/**
 * Открывает модалку выбранной операции.
 *
 * @param operation - Операция, по которой нужно показать позиции.
 */
const openModalOperation = (operation: IUniqueOperation): void => {
  // Сохраняем выбранную операцию, чтобы ModalOperation получила ее через props.
  state.selectOperation = operation;
};

/** Обновляет операции и закрывает назначение, если его исходный снимок заменён. */
const refreshSelectedOperation = async (): Promise<boolean> => {
  // Не подтверждаем старую ссылку после пересборки списка родительским мастером.
  const selectedOperation = state.selectOperation;

  await props.refreshOperations?.();

  if (!state.operations.includes(selectedOperation)) {
    state.selectOperation = null;

    return false;
  }

  return true;
};

/**
 * Проверяет, есть ли в операции позиции без назначенных исполнителей.
 *
 * @param operation - Операция с позициями производственного задания.
 * @returns true, если хотя бы у одной позиции нет исполнителя.
 */
const isNotSelectedUsers = (operation: any): boolean => {
  // Ищем первую позицию, где массив выбранных исполнителей пустой.
  const findNonSelectedUsers = operation.productionOperatioins.find(
    el => !el.selectedUsers.length
  );
  // Возвращаем булево значение для отображения предупреждения в карточке.
  return findNonSelectedUsers ? true : false;
};
</script>

<style scoped>
.empty-content {
  font-weight: 400;
  font-size: 18px;
  line-height: 100%;
  letter-spacing: 0;
  color: var(--text-primary);
  width: 100%;
  min-height: 105px;
  height: 100%;
}

.operations {
  & h3 {
    font-weight: 400;
    font-size: 18px;
    line-height: 100%;
    letter-spacing: 0;
    margin: 0 0 15px;
  }

  & .content {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 15px;

    & .type-operation {
      margin: 0;
      box-shadow: none;
      background-color: var(--surface-input-secondary);
      width: 250px;
      height: 75px;
      text-align: center;
      font-weight: 400;
      font-size: 14px;
      line-height: 18px;

      &.in-modal {
        background-color: var(--surface-overlay);
      }

      &.no-users {
        background-color: var(--table-surface-ban);
      }
    }
  }
}
</style>
