<template>
  <BasePage class="task-by-user">
    <template #title> Производственные задания по операциям </template>

    <template #default>
      <div class="task-by-user__list">
        <ExecutiveBody />
      </div>
    </template>
  </BasePage>
  <div v-if="!state.loader" data-testid="TaskByUser-Loader">
    <div id="print-content" data-testid="TaskByUser-PrintContent">
      <h3 data-testid="TaskByUser-User-Login">
        Сотрудник: <span class="bold">{{ state.data.user?.login }}</span>
      </h3>

      <Executive
        v-for="task of state.data.positions"
        :task="task"
        :key="task.id"
      />
    </div>

    <div class="btn-control" data-testid="TaskByUser-ButtonControl">
      <button
        class="btn-small"
        @click="router.go(-1)"
        data-testid="TaskByUser-Button-Back"
      >
        Назад
      </button>
      <button
        class="btn-small btn-add"
        @click="printPage"
        data-testid="TaskByUser-Button-Print"
      >
        Печать
      </button>
    </div>
  </div>
  <Loader v-else data-testid="TaskByUser-Loader" />
</template>

<script setup lang="ts">
import { useProductionTaskStore } from '@/stores/production-task';
import Executive from '@/views/Production/ProductionTask/Executive.vue';
import { reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import print from 'print-js';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveBody from '@/components/ProductionTask/ExecutiveBody.vue';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  data: {
    positions: [],
    user: { login: '' }
  }
});

const printPage = (): void => {
  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['add-marks'],
    documentTitle: 'Производственное задание',
    font_size: '10pt'
  });
};

(async () => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);

  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  state.data = await productionTaskStore.fetchGetTaskByUser({
    userId,
    taskId
  });

  state.loader = false;
})();
</script>

<style scoped>
.operation-table {
  width: 40%;
}

.btn-control {
  margin-top: 34px;
}

.add-time-btn {
  margin: 0px;
  padding: 0px;
  width: 200px;
  height: 25px;
}
</style>
