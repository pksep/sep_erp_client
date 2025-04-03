<template>
  <div v-if="!state.loader">
    <div id="print-content">
      <div v-if="state.tasks.length">
        <Executive
          v-for="task of state.tasks"
          :key="task.id"
          :task="task"
          :show-user="true"
        />
      </div>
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
import Executive from '@/views/Production/ProductionTask/Executive';
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import print from 'print-js';
import { showMessage } from '@/utils';
import { ProductionTaskByTypeOperatoinDto } from '@/stores/interfaces/production-task';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  tasks: []
});

const printPage = (): void => {
  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственное задание',
    font_size: '10pt'
  });
};

onMounted(async () => {
  if (!route.query.productionOperationType || !route.query.tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  const query: ProductionTaskByTypeOperatoinDto = route.query as any;
  state.tasks = await productionTaskStore.fetchGetTaskByTOperation(query);

  state.loader = false;
});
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
