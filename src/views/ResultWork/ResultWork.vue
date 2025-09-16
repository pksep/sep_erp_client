<template>
  <BasePage data-testid="ResultWork" class="result-work" id="result-work">
    <template #title> Результаты работы </template>
    <div
      class="result-work__responsible-block"
      data-testid="ResultWork-ResponsibleBlock"
    >
      <YCalendar
        is-range
        data-testid="ResultWork-ResponsibleBlock-Calendar"
        :range
        @change="handleChange"
      />

      <YBaseFilter
        v-model="state.choosenUsers"
        class="result-work__select"
        title="Сотрудники:"
        data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
        is-show-mini-options
        is-posible-to-clear
        default-option="Все"
        is-search
        :options="state.userInitials"
        @change="clearBaseFilter"
        @click="selectUser"
      />
      <YBaseFilter
        v-model="state.selectTypeOperation"
        title="Вид операции:"
        data-testid="ResultWork-ResponsibleBlock-SelectOperation"
        class="result-work__responsible-select-list"
        default-option="Все"
        is-posible-to-clear
        is-search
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
      v-model="state.entity"
      :range
      :total-time="state.totalTime"
    />
    <ModalUsersList
      v-show="state.openModal"
      :open-modal="state.openModal"
      :users-list="state.entity.userIds"
      @unmount="unmountUser"
      :data-testid="`ResultWork-ModalUsersList${random(1, 999)}`"
      @close="state.openModal = false"
    />
    <YLoader data-testid="ResultWork-Loader" v-if="state.loader" />
  </BasePage>
</template>

<script setup lang="ts">
import { random, isEqual } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

import TableResultWorkers from '@/components/ResultWork/Table.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useOperationStore } from '@/stores/operation';
import { getDefaultDate, areDatesEqual } from '@/utils';

import { useRoute } from 'vue-router';
import { useUsersStore } from '@/stores/users';

import type { TCroppedUser } from '@/stores/interfaces/users';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import { getFirstTime, getLastTime } from 'sep-yui';

const operationStore = useOperationStore();
const userStore = useUsersStore();
const route = useRoute();

const dateRange = route.query?.endDate
  ? getLastTime(
      new Date(
        Array.isArray(route.query.endDate)
          ? route.query.endDate[0]
          : route.query.endDate
      )
    )
  : getDefaultDate().end;
const startDate = getFirstTime(
  route.query?.startDate
    ? new Date(
        Array.isArray(route.query.startDate)
          ? route.query.startDate[0]
          : route.query.startDate
      )
    : new Date()
);

const { range, handleChange } = useCalendar({
  defaultRange: {
    start: startDate,
    end: dateRange
  }
});

const state = reactive({
  entity: {
    typeOperation: null,
    userIds: null,
    updateData: false
  },
  userInitials: [],
  choosenUsers: [],
  selectTypeOperation: null,
  noOpenModal: false,
  countUsers: 0,
  loader: true,
  isClearDisabled: true,
  isClearFilter: false,
  openModal: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  allTypeOperations: [],
  keyModalUser: 0,
  totalTime: 0
});

watch(
  () => [state.selectTypeOperation, state.userInitials, range.value],
  () => {
    if (
      state.selectTypeOperation === 'Все' &&
      areDatesEqual(startDate, range.value.start) &&
      areDatesEqual(dateRange, range.value.end) &&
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
    if (
      valueNumbers.length > 0 &&
      !isEqual(state.entity.userIds, valueNumbers)
    ) {
      state.entity.userIds = valueNumbers;
    }
  }
);

const clearResponsibleUser = (): void => {
  state.userInitials = [];
  state.selectTypeOperation = 'Все';
  state.entity.userIds = null;
  state.choosenUsers = [];
  state.entity.typeOperation = null;
  range.value = {
    start: startDate,
    end: dateRange
  };
  state.isClearDisabled = true;
};

const clearBaseFilter = (value: []): void => {
  if (Array.isArray(value)) {
    state.choosenUsers = [];
    state.userInitials = [];
    state.entity.userIds = null;
  }
};

const selectOperation = (val: string): void => {
  const operation = state.getTypeOperations.find(
    operation => operation.id === +val
  );

  state.entity.typeOperation = operation?.id;
  state.isClearFilter = true;
};

const unmountUser = (user: TCroppedUser[]): void => {
  state.userInitials = user.map(value => ({
    key: String(value.id),
    value: value.login,
    hint: value.initial
  }));
  state.choosenUsers = user.map(item => String(item.id));
  state.entity.userIds = user.map(item => item.id);
};

onMounted(async () => {
  await operationStore.getAllTypeOperations(true);
  state.allTypeOperations = state.getTypeOperations.map(operation => ({
    key: String(operation.id),
    value: operation.name
  }));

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

.result-work__responsible-block {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
  margin-bottom: 10px;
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
