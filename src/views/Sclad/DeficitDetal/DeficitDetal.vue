<template>
  <BasePage class="deficit-detal" data-testid="DeficitIzd">
    <template #title>{{ $t('sclad.partsDeficit') }}</template>

    <template #default>
      <main class="deficit-detal__content" data-testid="DeficitIzd-Main">
        <OrderFilter
          class="deficit-detal__order-filter"
          data-testid="DeficitIzd-Main-OrderFilter"
          :subtype-entity="[IzdType.detal]"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />

        <div
          class="deficit-detal__filters"
          data-testid="DeficitIzd-Main-Filters"
        >
          <YFilterTag
            class="deficit-detal__filter-tag"
            :options="state.statusWorkings"
            :multiply="false"
            :selected-values="[stateDeficitDetalTable.selectEnumStatus]"
            :title="`${$t('deficit.izd.filters.titles.status')}:`"
            data-testid="DeficitIzd-Main-Filters-Status"
            @change="value => unmountSelectFilter('selectEnumStatus', value)"
          />

          <YFilterTag
            class="deficit-detal__filter-tag"
            :options="state.enumDeficit"
            :multiply="false"
            :selected-values="[stateDeficitDetalTable.selectEnumDeficit]"
            :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
            data-testid="DeficitIzd-Main-Filters-Deficit"
            @change="value => unmountSelectFilter('selectEnumDeficit', value)"
          />
        </div>

        <DeficitDetalTable
          :detals="state.allDetal"
          class="deficit-detal__table"
          data-testid="DeficitIzd-Main-Table"
          @unmount-select="unmountSelect"
          @unmount-scroll="unmountScroll"
          @unmount-search="unmountSearch"
          @unmount-open-description="unmountOpenDescription"
          @unmount-open-order="unmountOpenOrder"
          @unmount-open-detal="unmountOpenDetal"
          @unmount-open-tech-process="unmoutnShowTechProcess"
        />

        <div class="deficit-detal__footer" data-testid="DeficitIzd-Main-Footer">
          <YButton
            class="deficit-detal__button"
            :disabled="!isCanPutIntoProduction"
            data-testid="DeficitIzd-Main-Footer-Button-IntoProduction"
            @click="handlePutIntoProduction"
          >
            {{ $t('deficit.detal.buttons.putIntoProduction') }}
          </YButton>
        </div>
      </main>

      <ModalDescription
        @close="state.showDescriptionModal = false"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        :data-testid="`DeficitIzd-ModalDescription`"
      />
      <ModalStartProduction
        :acess="state.hasAcess"
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        :data-testid="`DeficitIzd-ModalStartProduction`"
        @unmount-save="unmountStartProduction"
        @unmount-close="unmountCloseStartModal"
      />

      <ModalDetal
        v-if="state.parametrs_detal"
        @unmount="state.parametrs_detal = null"
        :id="state.parametrs_detal"
        :data-testid="`DeficitDetal-ModalDetal${state.parametrs_detal}`"
      />
      <ModalShipmentsToIzed
        :id="state.idForSchipment"
        :type="state.typeForShipment"
        v-if="state.shipmentKey"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`DeficitDetal-ModalShipmentsToIzed${state.shipmentKey}`"
      />
      <ModalTechProcess
        v-if="state.techProcessID"
        :key="state.techProcessKey"
        :entity-id="state.select_izd?.id"
        :entity-type="IzdType.detal"
        :documents="state.detalDocuments"
        @unmount="unmountTechProcess"
        :tech-process-id="state.techProcessID"
        :data-testid="`DeficitDetal-ModalTechProcess${state.techProcessID}`"
      />
      <ModalNeedShipmentsToSclad
        :id="state.select_izd.id"
        :key="state.modal_need_ship_key"
        :type="IzdType.detal"
        v-if="state.modal_need_ship_key && state.select_izd"
        :data-testid="`DeficitDetal-ModalTechProcess${state.select_izd.id}`"
      />
      <Loader v-if="state.loader" data-testid="DeficitIzd-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import { reactive, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import {
  EntityTypes,
  enumDeficit,
  IzdType,
  ModelDetal,
  moreMinusNum,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import DeficitDetalTable from '@/components/Sclad/DeficitDetal/DeficitDetalTable.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useDeficitDetalTable } from '@/components/Sclad/DeficitDetal/extension/use-deficit-detal-table';
import { TModalStartProductionSave } from '@/components/Sclad/interfaces/interfaces';
const detalStore = useDetalStore();
const authStore = useAuthStore();

const {
  fetchProductDeficit,
  callPagination,
  resetFilters,
  state: stateDeficitDetalTable,
  clearPagination
} = useDeficitDetalTable({
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(calle: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        try {
          state.loader = true;
          return await calle(...args);
        } finally {
          state.loader = false;
        }
      };
    },

    clearPagination: <T extends () => void>(func: T) => {
      return () => {
        func();
        state.toProductionArr = [];
      };
    }
  }
});

const isCanPutIntoProduction = computed(
  () => state.toProductionArr.length !== 0
);

const state = reactive({
  searchString: '',
  isShowStartModal: false,

  showDescriptionModal: false,

  parametrs: null,
  description: '',

  toProductionArr: [],

  select_izd: null,
  detalDocuments: [],

  detalModalKey: random(1, 999),
  parametrs_detal: null as number | null,

  loader: false,
  idForSchipment: null,
  typeForShipment: null,

  selectEnumStatus: statusWorkingsDeficit.all,
  selectEnumDeficit: enumDeficit.all,
  statusWorkings: [
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ],
  enumDeficit: [
    {
      label: 'Общие',
      value: enumDeficit.common,
      type: 'blue'
    },
    {
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ],

  techProcessKey: random(1, 999),
  techProcessID: null,

  shipmentKey: null,
  modal_need_ship_key: null,
  allDetal: computed(() => detalStore.allDetal),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitDetal', true)
  )
});

// Выбор дефицита
const unmountSelect = (products: ModelDetal[]): void => {
  state.toProductionArr = products;
};

// Скролл таблицы
const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitDetalTable.searchString = value;
};

// Открытие модального окна примечания
const unmountOpenDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

// Открытия модального окна списка заказов
const unmountOpenOrder = (id: number): void => {
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = id;
  state.shipmentKey = random(1, 999);
};

// Откытие модального окна детали
const unmountOpenDetal = (id: number): void => {
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

// Закрытие модально окна "Запустить в производство"
const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  stateDeficitDetalTable.entityIds = ids;
};
// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateDeficitDetalTable.typeEntity = type;
};

// Меняем параметры с учетом заказа
const unmountStartProduction = (
  data: TModalStartProductionSave<ModelDetal>[]
) => {
  if (!data && data.length === 0) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

// Открытие модального окна "Технологического процесса"
const unmoutnShowTechProcess = (detal: ModelDetal) => {
  if (!detal.techProcesses)
    return showMessage('', 'Нет Технологического процесса', 'w');

  state.select_izd = detal.id;
  state.detalDocuments = detal.documents;
  state.techProcessID = detal.techProcesses.id;
  state.techProcessKey = random(1, 999);
};

// выбор в фильтре тега
const unmountSelectFilter = (
  select: string,
  value: statusWorkingsDeficit | enumDeficit
): void => {
  if (value.length > 0) {
    stateDeficitDetalTable[select] = value[0];
  } else {
    if (Object.values(enumDeficit).some(val => val === value)) {
      stateDeficitDetalTable[select] = enumDeficit.all;
    } else {
      stateDeficitDetalTable[select] = statusWorkingsDeficit.all;
    }
  }
};

// Закрытие модального окна "Технологического процесса"
const unmountTechProcess = (): void => {
  state.techProcessID = null;
};

const handlePutIntoProduction = (): void => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Д и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.detal
  };
  state.isShowStartModal = true;
};

const changeMyQuantity = (id: number, minusValue: number): void => {
  const item = state.allDetal.find(item => item.id === id);

  item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
  item.production_ordered = item.production_ordered + minusValue;

  detalStore.setProductById(item.id, item);
};

onMounted(async () => {
  /**
   * очищаем все данные при загрузке страницы, потому что на других страницах
   * в store могли загрузить не корректные данные и забыть очистить
   */
  clearPagination();
  await fetchProductDeficit();
});

onUnmounted(() => {
  // сбрасываем фильтры и очищаем данные из store
  resetFilters();
});
</script>

<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

th {
  font-size: 11px;
}

.defdet_table {
  overflow: scroll;
  width: 100%;
  height: 75vh;
}

.scroll-table {
  user-select: none;
  width: 100%;
  display: inline-block;
  height: 67vh !important;
  overflow: scroll;
}

.min_width-100 {
  width: 100px;
  overflow: hidden;
  word-break: normal;
}

.min_width-120 {
  word-break: normal;
  overflow: hidden;
  width: 120px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

:global(body) {
  overflow-x: hidden;
}
.deficit-detal {
  width: 100%;
}
.deficit-detal__content {
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;
  grid-template-areas:
    'order filter'
    'table table'
    'footer footer';
}

.deficit-detal:has(.order-filter_open) .deficit-detal__content {
  grid-template-areas:
    'order filter'
    'order table'
    'footer footer';
}

.deficit-detal__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 326px);
}

.deficit-detal__filters {
  display: flex;
  gap: 10px;
}

.deficit-detal__filter-tag {
  grid-area: filter;
}

.deficit-detal__table-wrapper {
  width: 100%;
}

.deficit-detal__table {
  padding: 10px;
  background-color: var(--white);
  grid-area: table;
  overflow: auto;
  width: 100%;
  height: calc(100vh - 273px);
}

.deficit-detal__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
}

button.deficit-detal__button {
  padding: 11.5px 13px;
}
</style>
