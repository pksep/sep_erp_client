<template>
  <BasePage class="metalloworking-sclad">
    <template #title>Заказ склада на металлообработку</template>

    <template #default>
      <div class="metalloworking-sclad__content">
        <div class="metalloworking-sclad__row">
          <YButton
            class="metalloworking-sclad__button"
            type="outline"
            size="small"
            >Детали по операциями</YButton
          >
        </div>

        <div class="metalloworking-sclad__with-filters">
          <OrderFilter
            class="metalloworking-sclad__order"
            :subtype-entity="[IzdType.detal]"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div class="metalloworking-sclad__filters">
            <ParentFilter class="metalloworking-sclad__objects" />

            <YFilterTag
              :options="[]"
              title="Тип:"
              class="metalloworking-sclad__type"
            />

            <YBaseFilter
              class="metalloworking-sclad__executor"
              title="Исполнтиель:"
              default-option="Все"
              is-show-mini-options
              is-posible-to-clear
              v-model="stateMetalloworkinTable.usersId"
              :options="stateMetalloworkinTable.usersOptions"
              @click="unmountClickExecuterFilter"
            />

            <div class="metalloworking-sclad__executor"></div>
          </div>

          <div class="metalloworking-sclad__table-wrapper">
            <MetalloworkingScladTable
              class="metalloworking-sclad__table"
              :selected-columns
              :items="stateMetalloworkinTable.items"
              @unmount-scroll="unmountScroll"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectMetalloworking"
              @unmount-update="unmountUpdateByDetalId"
            />
          </div>

          <ShiftTransition>
            <SelectTablePrint
              v-if="isOpenSelectTablePrint"
              class="metalloworking-sclad__select-print"
              :items="stateMetalloworkinTable.optionsSelectColumn"
              @unmount-cancel="unmountCloseSelectTablePrint"
              @unmount-print="unmountPrint"
              @unmount-select="unmountSelectColumn"
            />
          </ShiftTransition>

          <div class="metalloworking-sclad__buttons">
            <YTooltip
              class="metalloworking-sclad__tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="isOpenSelectTablePrint"
            >
              <YButton
                class="metalloworking-sclad__button"
                size="small"
                :disabled="isOpenSelectTablePrint"
                @click="handleOpenSelectTablePrint"
              >
                Столбцы для печати
              </YButton>
            </YTooltip>

            <YButton class="metalloworking-sclad__button" size="small">
              Экспорт в EXCEL
            </YButton>

            <YButton
              :disabled="!isCanToArchive"
              class="metalloworking-sclad__button"
              size="small"
            >
              Архив
            </YButton>
          </div>
        </div>
      </div>

      <ModalUsersList
        v-if="state.isShowExecuter"
        :users-list="responsibleUserId"
        :open-modal="state.isShowExecuter"
        :data-testid="`MetalloworkingSclad-PrintControls-ModalUsersList`"
        @close="state.isShowExecuter = false"
        @unmount="unmountSelectExecuters"
      />

      <Loader
        v-if="state.loader"
        data-testid="MetalloworkingSclad-PrintControls-Loader"
      />
    </template>

    <!-- <template v-if="isOpenSelectTablePrint" #right-sidebar>
      
    </template> -->
  </BasePage>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 *
 */

import { ModelUser, OrderTypeEnum } from '@sep-erp-server/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { reactive, onMounted, computed } from 'vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { IzdType } from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import SelectTablePrint from '@/UI/Table/SelectTablePrint.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import MetalloworkingScladTable from '@/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue';
import useMetalloworkinScladTable from '@/components/Sclad/MetalloworkingSclad/extensions/use-metalloworking-sclad-table';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import { TCroppedUser } from '@/stores/interfaces/users';
import ParentFilter from '@/UI/ParentFilter.vue';

const authStore = useAuthStore();

const {
  handleOpenSelectTablePrint,
  isOpenSelectTablePrint,
  state: stateMetalloworkinTable,
  unmountCloseSelectTablePrint,
  unmountSelectColumn,
  unmountSearch,
  unmountUpdateByDetalId,
  handlePrint: unmountPrint,
  callPagination: unmountScroll,
  selectColumns,
  fetchOrderPagination
} = useMetalloworkinScladTable({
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
    }
  }
});

const responsibleUserId = computed(() =>
  stateMetalloworkinTable.usersId.map(id => Number(id))
);

const hasAcess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'stockOrderMetalworking',
    true
  )
);

const selectedColumns = computed(() =>
  selectColumns.value.map(column => column.value)
);

const isCanToArchive = computed(
  () => hasAcess.value && state.selectedMetalloworkingIds.length > 0
);

const state = reactive<{
  isShowExecuter: boolean;
  selectExecuter: ModelUser | null;
  selectedMetalloworkingIds: number[];
  loader: boolean;
}>({
  isShowExecuter: false,
  selectExecuter: null,
  selectedMetalloworkingIds: [],
  loader: false
});

// const unmountUser = async (user: ModelUser | null): Promise<void> => {
//   state.selectExecuter = user;

//   if (user?.id) {
//     state.loader = true;
//     // clearPaginationData();
//     // await updateData();
//     state.loader = false;
//   }
//   state.showUserModal = true;
// };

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

const unmountSelectExecuters = (value: TCroppedUser[]): void => {
  stateMetalloworkinTable.usersOptions = value.map(user => ({
    key: String(user.id),
    value: user.login,
    hint: user.initial
  }));

  stateMetalloworkinTable.usersId = value.map(user => String(user.id));
};

onMounted(async () => {
  await fetchOrderPagination();
});
</script>
<style scoped>
.metalloworking-sclad {
}

.metalloworking-sclad {
}
.metalloworking-sclad__main,
.metalloworking-sclad__content {
  display: flex;
  flex-direction: column;
}

.metalloworking-sclad__main {
  gap: 15px;
}

.metalloworking-sclad__content {
  gap: 10px;
}

.metalloworking-sclad__row {
}

.metalloworking-sclad__button {
}

.metalloworking-sclad__with-filters {
  --order-filter-width: 383px;
  width: 100%;
  display: grid;
  gap: 10px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto;
  /* grid-template-rows: 44px auto auto; */
  grid-template-areas:
    'order filter filter'
    'table table table'
    'footer footer footer';
}

.metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table'
    'order footer footer';
}

.metalloworking-sclad__with-filters:has(.metalloworking-sclad__select-print) {
  grid-template-areas:
    'order filter select'
    'table table select'
    'footer footer select';
}

.metalloworking-sclad__with-filters:has(
    .metalloworking-sclad__select-print
  ).metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter select'
    'order table select'
    'order footer select';
}

.metalloworking-sclad__select-print {
  grid-area: select;
  height: calc(100vh - 211px);
  width: 312px;
}

.metalloworking-sclad__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.metalloworking-sclad__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  padding: 9px 0;
  width: var(--order-filter-width, 380px);
}

.metalloworking-sclad__objects {
  --width: 400px;
  width: var(--width);
}

.metalloworking-sclad__type {
}

.metalloworking-sclad__executor {
  --width: 200px;
  --filter-padding: 10.5px 10px;
}

.metalloworking-sclad__executor :deep(.filter__options) {
  display: none;
}

.metalloworking-sclad__table-wrapper {
  width: 100%;
  grid-area: table;
  height: calc(100vh - 320px);
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  scrollbar-width: none;
}

.metalloworking-sclad__table-wrapper::-webkit-scrollbar {
  display: none;
}

.metalloworking-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 1px 10px 10px;
}

.metalloworking-sclad__with-filters:has(
    .metalloworking-sclad__select-print
  ).metalloworking-sclad__with-filters:has(.order-filter_open)
  .metalloworking-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px;
}

.metalloworking-sclad__table {
  max-height: calc(100vh - 350px);
}

.metalloworking-sclad__buttons {
  grid-area: footer;
  margin-top: 5px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
