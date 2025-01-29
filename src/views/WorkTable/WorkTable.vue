<template>
  <div data-testid="WorkTable-IssueForMe-Container">
    <div>
      <div>
        <IssueForMe />
      </div>
    </div>
  </div>
  <div class="block-two" data-testid="WorkTable-BlockTwo-Container">
    <h3 data-testid="WorkTable-PlanOperations-Title">План по операциям</h3>
    <MiniNavigation
      @unmount="filterTypeWorkers"
      :default_item="false"
      :arrData="['Металлообработка', 'Сборка']"
      data-testid="WorkTable-MiniNavigation-Component"
    />
    <div
      class="operation-block"
      data-testid="WorkTable-OperationBlock-Container"
    >
      <div
        class="type-operation"
        v-for="(operation, inx) of state.getTypeOperations"
        :key="operation"
        @click="openWorkerByOperation(operation)"
        :data-testid="`WorkTable-TypeOperation-Item${operation.id}`"
      >
        <span data-testid="WorkTable-TypeOperation-Index">{{ inx + 1 }}.</span>
        <span>
          <span
            npo-copy
            :data-testid="`WorkTable-TypeOperation-Name${operation.id}`"
          >
            {{ operation.name }}
          </span>

          <span :data-testid="`WorkTable-TypeOperation-Count${operation.id}`"
            >({{ operation.couns_working }})</span
          ></span
        >
      </div>
    </div>
  </div>

  <Loader v-if="state.loader" data-testid="WorkTable-Loader-Component" />
</template>

<script setup lang="ts">
import IssueForMe from '@/components/Issue/IssueForMe';
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useIssueStore } from '@/stores/issue';
import { useOperationStore } from '@/stores/operation';

const authStore = useAuthStore();
const issueStore = useIssueStore();
const operationStore = useOperationStore();
const router = useRouter();
const state = reactive({
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  loader: true,

  isWorker: 1, // 1 - metall, 2 - ass
  getAuth: computed(() => authStore.getAuth),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const openWorkerByOperation = oper => {
  const str =
    state.isWorker === 1
      ? '/metalloworking/operation-metall/'
      : '/assembly/operation-assemble/';
  router.push({ path: `${str}${oper.id}/${oper.name}` });
};

const filterTypeWorkers = async selectInx => {
  state.isWorker = selectInx;

  state.loader = true;
  await operationStore.getAllTypeOperationsStatic({
    forWorking: state.isWorker === 1 ? 'metall' : 'ass'
  });

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  if (state?.getAuth?.id) await issueStore.fetchIssueList(state.getAuth.id);

  await operationStore.getAllTypeOperationsStatic({
    forWorking: 'metall'
  });
  state.loader = false;
});
</script>

<style>
.select-small {
  width: 98%;
}
.container {
  flex-direction: column;
  padding: 10px;
  margin: 40px;
  margin-left: 210px;
  padding-top: 40px;
}
table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 16px;
}
.wort-page-table {
  font-size: 16px;
}
th {
  border: 1px solid #d3d3d3;
}
td {
  border: 1px solid #d3d3d3;
}
.block-one {
  width: max-content;
}
.block-one > .scroll-table {
  width: inherit;
}
</style>
