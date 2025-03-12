<template>
  <main class="result-work" data-testid="ResultWork">
    <h3 class="result-work__title" data-testid="ResultWork-Title">
      Результаты работы
    </h3>
    <div
      class="result-work__responsible-block"
      data-testid="ResultWork-ResponsibleBlock"
    >
      <YCalendar
        is-range
        data-testid="ResultWork-ResponsibleBlock-Calendar"
        :range="state.dateRange"
        @change="changeDatePicker"
      />

      <YButton
        :class="[
          'result-work__responsible-select-employee',
          { active: state.openModal }
        ]"
        type="outline"
        size="large"
        data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
        @click="selectUser"
      >
        Сотрудник:
        <YBadges
          class="result-work__responsible-select-employee__badge"
          disabled
          :type="state.userInitial != 'Все' ? 'blue' : 'default'"
          :text="state.userInitial"
        />
        <YButton
          v-if="state.userInitial != 'Все'"
          size="small"
          type="ghost"
          @click="clearUsers"
        >
          <YIcon name="cross-small" width="20" height="20" />
        </YButton>
        <span v-if="state.countUsers > 0"> + {{ state.countUsers }}</span>
      </YButton>
      <YSelectFilter
        title="Операция:"
        data-testid="ResultWork-ResponsibleBlock-SelectOperation"
        class="result-work__responsible-select-list"
        no-option-text="Все"
        :default-option="state.selectTypeOperation"
        :options="state.allTypeOperations"
        @change="selectOperation"
      />
      <YButton
        type="primary"
        size="small"
        :disabled="state.isClearDisabled"
        @click="clearResponsibleUser"
        data-testid="ResultWork-ResponsibleBlock-Clear"
      >
        Сбросить
      </YButton>
    </div>
    <TableResultWorkers
      v-if="!state.loader"
      v-model="state.obj"
      :date-range="state.dateRange"
    />
    <ModalUsersList
      v-show="state.openModal"
      :open-modal="state.openModal"
      :user-initial="state.userInitial"
      :data-testid="`ResultWork-ModalUsersList${state.obj?.userId}`"
      @close="state.openModal = false"
      @unmount="unmountUser"
    />
  </main>
  <YLoader data-testid="ResultWork-Loader" v-if="state.loader" />
</template>

<script setup lang="ts">
import { computed, onBeforeMount, reactive, watch } from 'vue';

import TableResultWorkers from '@/components/ResultWork/Table';
import ModalUsersList from '@/components/Users/ModalListUser';
import { useOperationStore } from '@/stores/operation';
import { getDefaultDate, areDatesEqual } from '@/utils';

import type { IRangeForDatePicker } from 'sep-yui';

const operationStore = useOperationStore();

const state = reactive({
  obj: {
    users: [],
    typeOperation: null,
    userId: null
  },
  userInitial: 'Все',
  selectTypeOperation: 'Все',
  noOpenModal: false,
  countUsers: 0,
  loader: false,
  dateRange: getDefaultDate(),
  isClearDisabled: true,
  openModal: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  allTypeOperations: []
});

const selectUser = (): void => {
  setTimeout(() => (state.noOpenModal = false), 100);
  if (!state.noOpenModal) state.openModal = true;
};

watch(
  () => [state.selectTypeOperation, state.userInitial, state.dateRange],
  () => {
    const date = getDefaultDate();
    if (
      state.selectTypeOperation == 'Все' &&
      state.userInitial == 'Все' &&
      areDatesEqual(state.dateRange.start, date.start) &&
      areDatesEqual(state.dateRange.end, date.end)
    ) {
      state.isClearDisabled = true;
    } else {
      state.isClearDisabled = false;
    }
  }
);

const clearUsers = (): void => {
  state.userInitial = 'Все';
  state.obj.userId = null;
  state.countUsers = 0;
  state.noOpenModal = true;
};

const clearResponsibleUser = (): void => {
  state.userInitial = 'Все';
  state.selectTypeOperation = 'Все';
  state.obj.userId = null;
  state.obj.typeOperation = null;
  state.dateRange = getDefaultDate();
  state.isClearDisabled = true;
};

const selectOperation = (val: string): void => {
  state.obj.typeOperation = state.getTypeOperations.find(
    operation => operation.name === val
  )?.id;
  state.selectTypeOperation = val;
};

const unmountUser = (user: any): void => {
  state.userInitial = user.map(item => item.login)[0] || 'Все';
  state.obj.userId = user.map(item => item.id)[0];
  state.countUsers = Math.max(0, user.length - 1);
  state.openModal = false;
};

const changeDatePicker = async (val: IRangeForDatePicker): Promise<void> => {
  if (val.start === null || val.end === null) return;
  state.dateRange = val;
};

onBeforeMount(async () => {
  await operationStore.getAllTypeOperations(true);
  state.allTypeOperations = state.getTypeOperations.map(
    operation => operation.name
  );
});
</script>

<style scoped>
.result-work {
  display: grid;
  justify-content: start;
  gap: 15px;
}

.result-work__title {
  font-size: 16px;
  color: var(--text-black);
  margin: 0;
  margin-top: 10px;
}

.result-work__responsible-block {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

button.button-yui-kit.result-work__responsible-select-employee {
  border-radius: 10px;
  padding: 10px 13px;
  border-color: var(--border-grey);
  color: var(--text-grey);
  background: var(--white);
  font-size: 14px;
  &:hover {
    border-color: var(--border-blue);
  }
  &.active {
    cursor: pointer;
    color: var(--text-blue);
    border-color: var(--border-blue);
  }
}

.result-work__responsible-select-list {
  & :deep(.filter__header) {
    padding-block: 11px;
    & span.filter__header-title {
      overflow: visible !important;
    }
    & .filter__options-badge {
      max-width: 20ch;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
    }
  }
}

:deep(button.date-picker-yui-kit__header-btn),
button.result-work__responsible-select-employee {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}
</style>
