<template>
  <BasePage @unmount-support="startTour">
    <template #title> План по операциям </template>

    <template #default>
      <div
        class="work-table-page"
        data-testid="WorkTable-Main"
        data-tour-id="WorkTable-Main"
      >
        <div
          v-if="!canViewHome"
          class="work-table-page__access-denied"
          data-testid="WorkTable-AccessDenied"
          role="status"
        >
          У вас нет прав для просмотра главной страницы
        </div>

        <div v-else>
          <YSwitch
            class="switch"
            data-tour-id="WorkTable-Switch"
            :default-value="labelSwitch"
            :items="types"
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
import useSwitch from '@/extensions/use-switch';
import { ModelTypeOperation, StockOrderType } from '@pksep/zod-shared';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useFilters from '@/extensions/filters/use-filter';
import { setQueryString } from '@/extensions/filters/query-filter-utils';
import { usePermissionsStore } from '@/stores/permissions';
import { HOME_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

const authStore = useAuthStore();
const operationStore = useOperationStore();
const router = useRouter();
const onboardingStore = useOnboardingStore();
const permissionsStore = usePermissionsStore();

const props = defineProps<{
  type?: StockOrderType;
}>();

const { types, handleSwitch, getLabelByValue } = useSwitch([
  {
    label: 'Металлообработка',
    value: StockOrderType.metall
  },
  {
    label: 'Сборка',
    value: StockOrderType.ass
  }
]);

const { setQueries } = useFilters();

const state = reactive({
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  loader: true,

  isWorker: props.type || StockOrderType.metall,
  getAuth: computed(() => authStore.getAuth),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const labelSwitch = computed(() => getLabelByValue(state.isWorker));

/** Определяет доступность содержимого главной страницы. */
const canViewHome = computed<boolean>(() =>
  permissionsStore.can(
    HOME_VIEW_PERMISSION.resource,
    HOME_VIEW_PERMISSION.action
  )
);

/** Открывает рабочую таблицу выбранного типа операции. */
const openWorkerByOperation = (operation: ModelTypeOperation): void => {
  // Маршрут зависит от выбранного режима металлообработки или сборки.
  const str =
    state.isWorker === StockOrderType.metall
      ? 'operation-metall'
      : 'operation-assemble';
  router.push({
    name: str,
    params: {
      operationId: operation.id,
      operationName: operation.name
    }
  });
};

/** Переключает режим главной страницы и загружает его статистику. */
const filterTypeWorkers = async (
  item: ISwitchEmitItem<StockOrderType>
): Promise<void> => {
  // Значение переключателя синхронизируется с query-параметром страницы.
  state.isWorker = handleSwitch(item);
  setQueries({
    type: setQueryString(state.isWorker)
  });

  state.loader = true;
  await operationStore.getAllTypeOperationsStatic({
    forWorking: state.isWorker
  });

  state.loader = false;
};

/** Запускает обучение только для доступного содержимого главной страницы. */
const startTour = (): void => {
  // Тур не запускается для скрытого содержимого главной страницы.
  if (!canViewHome.value) return;

  onboardingStore.runTour('home');
};

/** Инициализирует разрешённое содержимое главной страницы. */
const initializeHomePage = async (): Promise<void> => {
  // Запрещённая страница не запрашивает и не раскрывает статистику операций.
  if (!canViewHome.value) {
    state.loader = false;
    return;
  }

  state.loader = true;
  onboardingStore.registerTour('home', homeTour);

  await operationStore.getAllTypeOperationsStatic({
    forWorking: state.isWorker
  });
  state.loader = false;
};

onMounted(initializeHomePage);
</script>

<style scoped>
.work-table-page {
  & .work-table-page__access-denied {
    display: flex;
    min-height: 160px;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    color: var(--text-secondary);
    background-color: var(--surface-overlay);
    font-size: 16px;
    text-align: center;
  }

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
