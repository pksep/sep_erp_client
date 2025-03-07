<template>
  <main class="result-work" data-testid="ResultWork">
    <h3 class="result-work__title" data-testid="ResultWork-Title">
      Результаты работы
    </h3>
    <div data-testid="ResultWork-ResponsibleBlock">
      <YCalendar is-range data-testid="ResultWork-ResponsibleBlock-Calendar" />
      <YSelectFilter
        title="Операция:"
        data-testid="ResultWork-ResponsibleBlock-SelectOperation"
      />
      <YSelectFilter
        title="Сотрудник:"
        data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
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
      :responsible-user-id="state.responsibleUserId"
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
  loader: false,
  responsibleUserId: null,
  openModal: false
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
</script>

<style scoped></style>
