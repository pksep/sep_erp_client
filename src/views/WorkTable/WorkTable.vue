<template>
  <BasePage @unmount-support="startTour">
    <template #title> План по операциям </template>

    <template #default>
      <div
        class="work-table-page"
        data-testid="WorkTable-Main"
        data-tour-id="WorkTable-Main"
      >
        <div>
          <YSwitch
            class="switch"
            data-tour-id="WorkTable-Switch"
            :items="['Металлообработка', 'Сборка']"
            @change="filterTypeWorkers"
          />
          <div v-show="!state.loader" class="cards">
            <Card
              v-for="operation of state.getTypeOperations"
              :key="operation.id"
              class="card"
              data-tour-id="WorkTable-Card"
              @click="openWorkerByOperation(operation)"
            >
              {{ operation.name }} ({{ operation.countWorking }})
            </Card>
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { Card } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useOnboardingStore } from '@/stores/onboarding';
import { homeTour } from '@/views/WorkTable/home.tour';

const authStore = useAuthStore();
const operationStore = useOperationStore();
const router = useRouter();
const onboardingStore = useOnboardingStore();

const state = reactive({
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  loader: true,

  isWorker: 0, // 0 - metall, 1 - ass
  getAuth: computed(() => authStore.getAuth),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const openWorkerByOperation = oper => {
  const str = state.isWorker === 0 ? 'operation-metall' : 'operation-assemble';
  router.push({
    name: str,
    params: {
      operationId: oper.id,
      operationName: oper.name
    }
  });
};

const filterTypeWorkers = async ({ index }) => {
  state.isWorker = index;

  state.loader = true;
  await operationStore.getAllTypeOperationsStatic({
    forWorking: state.isWorker === 0 ? 'metall' : 'ass'
  });

  state.loader = false;
};

const startTour = () => {
  onboardingStore.runTour('home');
};

onMounted(async () => {
  state.loader = true;
  onboardingStore.registerTour('home', homeTour);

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
