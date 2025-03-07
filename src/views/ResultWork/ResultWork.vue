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
        :options="state.obj.users"
        @change="selectUser"
      />
      <YButton
        type="primary"
        size="small"
        :disabled="state.responsibleUserId ?? true"
        @click="clearResponsibleUser"
        data-testid="ResultWork-ResponsibleBlock-Clear"
      >
        Сбросить
      </YButton>
    </div>

    <TableResultWorkers
      v-if="!state.loader"
      v-model="state.obj"
      :responsible-user-id="state.responsibleUserId"
      :date-range="state.dateRange"
    />
    <ModalUsersList v-if="state.openModal" get_one @unmount="unmountUser" />
    <YLoader data-testid="ResultWork-Loader" v-if="state.loader" />
  </main>
</template>

<script setup lang="ts">
// import { random } from 'lodash';
import { reactive } from 'vue';
import TableResultWorkers from '@/components/ResultWork/Table';
import ModalUsersList from '@/components/Users/ModalListUser';

const state = reactive({
  obj: {
    users: [],
    marks: []
  },
  loader: false,
  responsibleUserId: null,
  openModal: false,
  dateRange: {
    start: new Date(1985, 1, 1),
    end: new Date()
  }
});

const selectUser = () => {
  state.openModal = true;
};

const clearResponsibleUser = () => {
  state.responsibleUserId = null;
};

const unmountUser = async (user: any): Promise<void> => {
  state.responsibleUserId = user?.id;
};

const changeDatePicker = async val => {
  state.dateRange = val;
};
</script>

<style scoped>
.result-work {
  display: grid;
  border: none;
  padding: 0;
  align-items: initial;
  margin: 0;
  & * {
    margin: 0;
  }
}
</style>
