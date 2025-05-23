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

      <YBaseFilter
        class="result-work__select"
        title="Сотрудники:"
        is-show-mini-options
        is-posible-to-clear
        v-model="state.choosenUsers"
        :options="state.userInitials"
        default-option="Все"
        @change="clearBaseFilter"
        @click="selectUser"
      />
      <YSelectFilter
        title="Вид операции:"
        data-testid="ResultWork-ResponsibleBlock-SelectOperation"
        :enable-clear-all="state.isClearFilter"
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
      :users-list="state.obj.userIds"
      @unmount="unmountUser"
      :data-testid="`ResultWork-ModalUsersList${random(1, 999)}`"
      @close="state.openModal = false"
    />
  </main>
  <YLoader data-testid="ResultWork-Loader" v-if="state.loader" />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

import TableResultWorkers from '@/components/ResultWork/Table.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useOperationStore } from '@/stores/operation';
import { getDefaultDate, areDatesEqual } from '@/utils';
import getUTCDate from '@/utils/date/get-utc-date';

import { useRoute } from 'vue-router';
import { useUsersStore } from '@/stores/users';

import type { TCroppedUser } from '@/stores/interfaces/users';
import type { IRangeForDatePicker } from 'sep-yui';

const operationStore = useOperationStore();
const userStore = useUsersStore();
const route = useRoute();

const state = reactive({
  obj: {
    typeOperation: null,
    userIds: null,
    updateData: false
  },
  userInitials: [],
  choosenUsers: [],
  selectTypeOperation: 'Все',
  noOpenModal: false,
  countUsers: 0,
  loader: true,
  dateRange: getDefaultDate(),
  isClearDisabled: true,
  isClearFilter: false,
  openModal: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  allTypeOperations: [],
  keyModalUser: 0
});

watch(
  () => [state.selectTypeOperation, state.userInitials, state.dateRange],
  () => {
    const date = getDefaultDate();
    if (
      state.selectTypeOperation === 'Все' &&
      areDatesEqual(state.dateRange.start, date.start) &&
      areDatesEqual(
        getUTCDate(new Date(state.dateRange.end.setHours(0, 0, 0, 0))),
        date.end
      ) &&
      state.userInitials.length === 0
    ) {
      state.isClearDisabled = true;
      state.isClearFilter = false;
    } else {
      state.isClearDisabled = false;
    }
  }
);

const selectUser = (): void => {
  state.openModal = true;
};

watch(
  () => state.choosenUsers,
  newValue => {
    const valueNumbers = newValue.map(item => Number(item));
    if (valueNumbers.length > 0 && state.obj.userIds != valueNumbers) {
      state.obj.userIds = valueNumbers;
    }
  }
);

const clearResponsibleUser = (): void => {
  state.userInitials = [];
  state.selectTypeOperation = 'Все';
  state.obj.userIds = null;
  state.choosenUsers = [];
  state.obj.typeOperation = null;
  state.dateRange = getDefaultDate();
  state.isClearDisabled = true;
};

const clearBaseFilter = (value: []): void => {
  if (Array.isArray(value)) {
    state.choosenUsers = [];
    state.userInitials = [];
    state.obj.userIds = null;
  }
};

const selectOperation = (val: string): void => {
  state.obj.typeOperation = state.getTypeOperations.find(
    operation => operation.name === val
  )?.id;
  state.selectTypeOperation = val;
  state.isClearFilter = true;
};

const unmountUser = (user: TCroppedUser[]): void => {
  state.userInitials = user.map(value => ({
    key: String(value.id),
    value: value.login,
    hint: value.initial
  }));
  state.choosenUsers = user.map(item => String(item.id));
  state.obj.userIds = user.map(item => item.id);
};

const changeDatePicker = async (val: IRangeForDatePicker): Promise<void> => {
  if (val.start === null) {
    state.isClearDisabled = false;
    state.dateRange.end = val.end;
    state.dateRange.start = null;
    return;
  }
  if (val.end === null) {
    state.isClearDisabled = false;
    state.dateRange.start = val.start;
    state.dateRange.end = new Date(8.64e15);
    return;
  }
  state.dateRange = val;
};

onMounted(async () => {
  await operationStore.getAllTypeOperations(true);
  state.allTypeOperations = state.getTypeOperations.map(
    operation => operation.name
  );

  const responsibleUserId = Number(route.query?.userId);
  if (responsibleUserId) {
    const user = await userStore.getUserById(responsibleUserId);

    user && unmountUser([user]);
  }

  state.loader = false;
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

button.button-yui-kit.outline-yui-kit.result-work__responsible-select-employee {
  border-radius: 10px;
  padding: 10px 13px;
  border-color: var(--border-grey);
  color: var(--text-grey);
  background: var(--white);
  font-size: 14px;
  &:hover {
    border-color: var(--border-blue);
  }
  &:focus-visible,
  &:focus {
    border-color: var(--border-grey);
  }
  &.active {
    cursor: pointer;
    color: var(--text-blue);
    border-color: var(--border-blue);
  }
}

.result-work .result-work__select {
  --filter-padding: 11px 10px;
  width: auto;
  & :deep(.filter__header) {
    max-width: inherit;
  }
}

.result-work .result-work__select :deep(.filter__options) {
  display: none;
}

.result-work__responsible-select-list {
  & :deep(.filter__header) {
    padding-block: 11px;
    width: inherit;
    max-width: calc(161px + 20ch);
  }

  & :deep(.filter__options) {
    max-height: 425px;
  }
}

:deep(button.date-picker-yui-kit__header-btn) {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}
</style>
