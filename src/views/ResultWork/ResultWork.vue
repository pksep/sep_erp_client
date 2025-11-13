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
        @change="handleRange"
      />

      <YBaseFilter
        v-model="stateTable.choosenUsers"
        class="result-work__select"
        title="Сотрудники:"
        data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
        is-show-mini-options
        is-posible-to-clear
        default-option="Все"
        is-search
        :options="stateTable.userInitials"
        @change="clearUserFilter"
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
        :disabled="isClearDisabled"
        @click="clearResponsibleUser"
        data-testid="ResultWork-ResponsibleBlock-Clear"
      >
        Сбросить
      </YButton>
    </div>

    <TableResultWorkers
      :items="getMarks"
      :total-time="stateTable.resultTime"
      :search-value="stateTable.searchString"
      @unmount-search="handleSearch"
      @unmount-scroll="callPagination"
    />

    <ModalUsersList
      :open-modal="state.openModal"
      :users-list="stateTable.responsibleUserIds"
      @unmount="unmountUser"
      :data-testid="`ResultWork-ModalUsersList`"
      @close="state.openModal = false"
    />
    <Loader data-testid="ResultWork-Loader" v-if="state.loader" />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';

import TableResultWorkers from '@/components/ResultWork/Table.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useOperationStore } from '@/stores/operation';
import { areDatesEqual } from '@/utils';

import { useRoute } from 'vue-router';
import { useUsersStore } from '@/stores/users';

import BasePage from '@/components/BasePage/BasePage.vue';
import useResultWorkTable from '@/components/ResultWork/extensions/use-result-work-table';

const operationStore = useOperationStore();
const userStore = useUsersStore();
const route = useRoute();

const props = defineProps<{
  q?: string;
  userId?: string;
  startDate?: string | null;
  endDate?: string | null;
  responsibleUserIds: string[];
  typeOperation: string;
}>();

const {
  fetchMarks,
  state: stateTable,
  callPagination,
  handleRange,
  handleSearch,
  range,
  reset,
  getMarks,
  initUsersFilter,
  unmountUser,
  clearUserFilter
} = useResultWorkTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          const res = await calle();

          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  },
  filters: {
    q: props.q,
    responsibleUserIds: props.responsibleUserIds
      ? Array.isArray(props.responsibleUserIds)
        ? props.responsibleUserIds.map(Number)
        : [Number(props.responsibleUserIds)]
      : [],
    selectTypeOperation: props.typeOperation
      ? Number(props.typeOperation)
      : undefined,
    rangeStart: props.startDate
      ? new Date(props.startDate)
      : props.startDate === null
        ? null
        : undefined,
    rangeEnd: props.endDate
      ? new Date(props.endDate)
      : props.endDate === null
        ? null
        : undefined
  }
});

const state = reactive({
  entity: {
    typeOperation: null,
    updateData: false
  },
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

const isClearDisabled = computed(() => {
  return (
    state.selectTypeOperation === null &&
    areDatesEqual(new Date(), range.value.start) &&
    areDatesEqual(new Date(), range.value.end) &&
    stateTable.userInitials.length === 0
  );
});

watch(
  () => [state.selectTypeOperation, range.value],
  () => {
    if (
      state.selectTypeOperation === 'Все' &&
      areDatesEqual(new Date(), range.value.start) &&
      areDatesEqual(new Date(), range.value.end) &&
      stateTable.userInitials.length === 0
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

const clearResponsibleUser = (): void => {
  reset();
  state.selectTypeOperation = null;
  state.entity.typeOperation = null;
  fetchMarks();
};

const selectOperation = (val: string): void => {
  const operation = state.getTypeOperations.find(
    operation => operation.id === +val
  );

  state.entity.typeOperation = operation?.id;
  state.isClearFilter = true;
};

const initOperation = async (): Promise<void> => {
  await operationStore.getAllTypeOperations(true);
  state.allTypeOperations = state.getTypeOperations.map(operation => ({
    key: String(operation.id),
    value: operation.name
  }));
};

const init = async (): Promise<void> => {
  await Promise.allSettled([initOperation(), initUsersFilter(), fetchMarks()]);
  state.loader = false;
};

onMounted(async () => {
  init();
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
