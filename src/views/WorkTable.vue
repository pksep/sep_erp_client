<template>
  <div>
    <div>
      <div>
        <IssueForMe />
      </div>
    </div>
    <div class="block-two">
      <h3>План по операциям</h3>
      <MiniNavigation
        @unmount="filterTypeWorkers"
        :default_item="false"
        :arrData="['Металлообработка', 'Сборка']"
      />
      <div class="operation-block">
        <div
          class="type-operation"
          v-for="(operation, inx) of state.getTypeOperations"
          :key="operation"
          @click="openWorkerByOperation(operation)"
        >
          <span>{{ inx + 1 }}.</span>
          <span
            >{{ operation.name }}
            <span>({{ operation.couns_working }})</span></span
          >
        </div>
      </div>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import { useStore } from 'vuex';
import IssueForMe from '@/components/Issue/IssueForMe';
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';
import { useIssueStore } from '@/stores/issue.ts';
import { useOperationStore } from '@/stores/operation';

const store = useStore();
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
