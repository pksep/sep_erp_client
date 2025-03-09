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
      <YSelectFilter
        title="Операция:"
        data-testid="ResultWork-ResponsibleBlock-SelectOperation"
        :options="state.obj.marks"
      />
      <YSelectFilter
        title="Сотрудник:"
        data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
        default-option="Все"
        :options="state.obj.users"
        @change="selectUser"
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
      v-if="state.openModal"
      :user-initial="state.obj.userInitial"
      :open-modal="state.openModal"
      @close="state.openModal = false"
      @unmount="unmountUser"
    />
  </main>
  <YLoader data-testid="ResultWork-Loader" v-if="state.loader" />
</template>

<script setup lang="ts">
// import { random } from 'lodash';
import { reactive } from 'vue';
import TableResultWorkers from '@/components/ResultWork/Table';
import ModalUsersList from '@/components/Users/ModalListUser';
import type { IRangeForDatePicker } from 'sep-yui';

const state = reactive({
  obj: {
    users: [],
    marks: [],
    userInitial: null,
    userId: null
  },
  loader: false,
  dateRange: {
    start: new Date(1985, 1, 1),
    end: new Date()
  },
  isClearDisabled: true,
  openModal: false
});

const selectUser = (val: string): void => {
  state.openModal = true;
  state.obj.userInitial = val;
};

const clearResponsibleUser = (): void => {
  state.obj.userInitial = null;
  state.isClearDisabled = true;
};

const unmountUser = async (user: any): Promise<void> => {
  state.obj.userId = user?.id;
  state.isClearDisabled = false;
  state.openModal = false;
};

const changeDatePicker = async (val: IRangeForDatePicker): Promise<void> => {
  state.dateRange = val;
};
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
</style>
