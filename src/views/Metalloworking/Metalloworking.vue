<template>
  <BasePage class="metalloworking">
    <template #title> Металлообработка </template>

    <template #default>
      <div class="metalloworking__content">
        <div class="metalloworking__row">
          <YButton
            class="metalloworking__button"
            type="outline"
            size="small"
            @click="handleClickDetalByOperation"
          >
            Детали по операциям
          </YButton>
        </div>

        <div class="metalloworking__with-filters">
          <OrderFilter
            class="metalloworking__order"
            :subtype-entity="[IzdType.detal]"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div class="metalloworking__filters">
            <ParentFilter
              class="metalloworking__objects"
              @unmount-select="unmountChangePrantData"
            />

            <YBaseFilter
              v-model="stateMetalloworkinTable.usersId"
              class="metalloworking__executor"
              title="Исполнтиель:"
              default-option="Все"
              is-show-mini-options
              is-posible-to-clear
              :options="stateMetalloworkinTable.usersOptions"
              :is-opened="state.isShowExecuter"
              @click="unmountClickExecuterFilter"
            />
          </div>

          <div class="metalloworking__table-wrapper">
            <MetalloworkingTable
              class="metalloworking__table"
              :selected-columns="stateMetalloworkinTable.selectColumns"
              :items="stateMetalloworkinTable.items"
              @unmount-scroll="unmountScroll"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectMetalloworking"
              @unmount-update="unmountUpdateByDetalId"
            />
          </div>

          <ShiftTransition>
            <ExportTable
              v-if="isOpenSelectTablePrint"
              class="metalloworking__select-print"
              :columns="stateMetalloworkinTable.optionsSelectColumn"
              :elements="stateMetalloworkinTable.items"
              translationPrefix="metalloworkingTable"
              @unmount-cancel="unmountCloseSelectTablePrint"
              @unmount-select="unmountSelectColumn"
            />
          </ShiftTransition>

          <div class="metalloworking__buttons">
            <YTooltip
              class="metalloworking__tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="isOpenSelectTablePrint"
            >
              <YButton
                class="metalloworking__button"
                size="small"
                :disabled="isOpenSelectTablePrint"
                @click="handleOpenSelectTablePrint"
              >
                Столбцы для печати
              </YButton>
            </YTooltip>

            <YButton class="metalloworking__button" size="small" disabled>
              Экспорт в EXCEL
            </YButton>

            <YButton
              :disabled="!isCanToArchive"
              class="metalloworking__button"
              size="small"
              @click="handleArchive"
            >
              Архив
            </YButton>
          </div>
        </div>
      </div>

      <ModalUsersList
        v-if="state.isShowExecuter"
        get-one
        :users-list="responsibleUserId"
        :open-modal="state.isShowExecuter"
        :data-testid="`MetalloworkingSclad-PrintControls-ModalUsersList`"
        @close="state.isShowExecuter = false"
        @unmount="unmountSelectExecuters"
      />

      <ModalWorkingsOperations
        :key="state.keyModal"
        v-if="state.isShowDetalByOperation"
        is_type="metall"
        :data-testid="`MetalloworkingSclad-PrintControls-ModalWorkingsOperations`"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountCloseModal"
        @unmount-confirm="unmountArchive(state.selectedMetalloworkingIds)"
      >
        <template #title> Архивировать </template>

        <template #default>
          Вы уверены что хотите перенести в архив выбранные заказы склада?
        </template>
      </ModalConfirm>

      <Loader
        v-if="state.loader"
        data-testid="MetalloworkingSclad-PrintControls-Loader"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { IzdType, ModelUser, OrderTypeEnum } from '@sep-erp-server/zod-shared';
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations.vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import useMetalloworkinTable from '@/components/Metalloworking/extensions/use-metalloworking-table';
import { TCroppedUser } from '@/stores/interfaces/users';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import MetalloworkingTable from '@/components/Metalloworking/MetalloworkingTable.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';

const authStore = useAuthStore();

const {
  handleOpenSelectTablePrint,
  isOpenSelectTablePrint,
  state: stateMetalloworkinTable,
  unmountCloseSelectTablePrint,
  unmountSelectColumn,
  unmountSearch,
  unmountUpdateByDetalId,
  unmountChangePrantData,
  unmountArchive,
  callPagination: unmountScroll,
  clearPagination,
  fetchOrderPagination
} = useMetalloworkinTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    },
    archive: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const hasAcess = computed(() =>
  authStore.hasRoleAccess('metalloworking', 'changeEverything')
);

const responsibleUserId = computed(() =>
  stateMetalloworkinTable.usersId.map(id => Number(id))
);

const isCanToArchive = computed(
  () => hasAcess.value && state.selectedMetalloworkingIds.length > 0
);

const state = reactive<{
  isShowExecuter: boolean;
  isShowDetalByOperation: boolean;
  isShowConfirm: boolean;
  selectExecuter: ModelUser | null;
  selectedMetalloworkingIds: number[];
  loader: boolean;
  keyModal: number;
}>({
  isShowExecuter: false,
  isShowDetalByOperation: false,
  isShowConfirm: false,
  selectExecuter: null,
  selectedMetalloworkingIds: [],
  loader: false,
  keyModal: 0
});
const unmountCloseModal = (): void => {
  state.isShowExecuter = false;
  state.isShowDetalByOperation = false;
  state.isShowConfirm = false;
};

const unmountSelectMetalloworking = (ids: number[]): void => {
  state.selectedMetalloworkingIds = ids;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateMetalloworkinTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateMetalloworkinTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateMetalloworkinTable.stockIds = ids;
      break;
  }
};

// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateMetalloworkinTable.typeEntity = type;
};
const unmountClickExecuterFilter = (): void => {
  state.isShowExecuter = true;
};

const unmountSelectExecuters = (value: TCroppedUser): void => {
  stateMetalloworkinTable.usersOptions = [
    {
      hint: value.initial,
      key: String(value.id),
      value: value.login
    }
  ];

  stateMetalloworkinTable.usersId = stateMetalloworkinTable.usersOptions.map(
    user => user.key
  );
};

const handleClickDetalByOperation = (): void => {
  state.isShowDetalByOperation = true;
  state.keyModal++;
};

const handleArchive = (): void => {
  state.isShowConfirm = true;
};

onMounted(async () => {
  clearPagination();
  await fetchOrderPagination();
});

onBeforeUnmount(async () => {
  clearPagination();
});
</script>
<style scoped>
.metalloworking {
}

.metalloworking {
}
.metalloworking__main,
.metalloworking__content {
  display: grid;
  align-content: start;
}

.metalloworking__main {
  gap: 15px;
}

.metalloworking__content {
  gap: 10px;
}

.metalloworking__row {
}

.metalloworking__button {
}

.metalloworking__with-filters {
  --order-filter-width: 383px;
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto;
  /* grid-template-rows: 44px auto auto; */
  grid-template-areas:
    'order filter filter'
    'table table table'
    'footer footer footer';
}

.metalloworking__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table'
    'order footer footer';
}

.metalloworking__with-filters:has(.metalloworking__select-print) {
  grid-template-areas:
    'order filter select'
    'table table select'
    'footer footer select';
}

.metalloworking__with-filters:has(
    .metalloworking__select-print
  ).metalloworking__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter select'
    'order table select'
    'order footer select';
}

.metalloworking__select-print {
  grid-area: select;
  --export-table-offset: 411px;
  max-width: 312px;
}

.metalloworking__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  gap: 10px;
}

.metalloworking__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  padding: 9px 0;
  width: var(--order-filter-width, 380px);
}

.metalloworking__objects {
  --width: 400px;
  width: var(--width);
}

.metalloworking__type {
}

.metalloworking__executor {
  --width: 200px;
  --filter-padding: 10.5px 10px;
}

.metalloworking__executor :deep(.filter__options) {
  display: none;
}

.metalloworking__table-wrapper {
  width: 100%;
  grid-area: table;
  overflow: auto;
  height: calc(100vh - 330px);
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  scrollbar-width: none;
}

.metalloworking__table-wrapper::-webkit-scrollbar {
  display: none;
}

.metalloworking__table {
  max-height: calc(100vh - 360px);
}

.metalloworking__buttons {
  grid-area: footer;
  display: flex;
  justify-self: end;
  gap: 10px;
}
</style>
