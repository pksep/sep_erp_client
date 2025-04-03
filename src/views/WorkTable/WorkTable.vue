<template>
  <BasePage>
    <template #title> План по операциям </template>

    <template #default>
      <div class="work-table-page">
        <div>
          <YSwitch
            class="switch"
            :items="['Металлообработка', 'Сборка']"
            @change="filterTypeWorkers"
          />
          <div class="cards">
            <Card
              class="card"
              v-for="operation of state.getTypeOperations"
              :key="operation"
              @click="openWorkerByOperation(operation)"
            >
              {{ operation.name }} ({{ operation.couns_working }})
            </Card>
          </div>
        </div>

        <Loader v-if="state.loader" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useIssueStore } from '@/stores/issue';
import { useOperationStore } from '@/stores/operation';
import { Card } from 'sep-yui';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const issueStore = useIssueStore();
const operationStore = useOperationStore();
const router = useRouter();
const state = reactive({
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  loader: true,

  isWorker: 0, // 0 - metall, 1 - ass
  getAuth: computed(() => authStore.getAuth),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const openWorkerByOperation = oper => {
  const str =
    state.isWorker === 0
      ? '/metalloworking/operation-metall/'
      : '/assembly/operation-assemble/';
  router.push({ path: `${str}${oper.id}/${oper.name}` });
};

const filterTypeWorkers = async ({ index }) => {
  state.isWorker = index;

  state.loader = true;
  await operationStore.getAllTypeOperationsStatic({
    forWorking: state.isWorker === 0 ? 'metall' : 'ass'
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

<style scoped>
.work-table-page {
  & .switch {
    width: max-content;
  }

  & .cards {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    margin-top: 15px;

    & .card {
      width: 250px;
      text-align: center;
      margin: 0;
    }
  }
}
</style>
