<template>
  <BasePage class="deficit-izd" data-testid="DeficitIzd">
    <template #title>{{ $t('sclad.deficit') }}</template>

    <template #default>
      <main class="deficit-izd__content" data-testid="DeficitIzd-Main">
        <OrderFilter
          class="deficit-izd__order-filter"
          data-testid="DeficitIzd-Main-OrderFilter"
        />

        <div class="deficit-izd__filters" data-testid="DeficitIzd-Main-Filters">
          <YFilterTag
            class="deficit-izd__filter-tag"
            :options="state.statusWorkings"
            :selected-values="[state.selectEnumStatus]"
            :title="`${$t('deficit.izd.filters.titles.status')}:`"
            data-testid="DeficitIzd-Main-Filters-Status"
            @change="value => selectFilter('selectEnumStatus', value)"
          />

          <YFilterTag
            class="deficit-izd__filter-tag"
            :options="state.enumDeficit"
            :selected-values="[state.selectEnumDeficit]"
            :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
            data-testid="DeficitIzd-Main-Filters-Deficit"
            @change="value => selectFilter('selectEnumDeficit', value)"
          />
        </div>

        <DeficitIzdTable
          :products="state.allProduct"
          class="deficit-izd__table"
          data-testid="DeficitIzd-Main-Table"
          @unmount-select="unmountSelect"
          @unmount-scroll="unmountScroll"
          @unmount-search="unmountSearch"
          @unmount-open-description="unmountOpenDescription"
          @unmount-open-order="unmountOpenOrder"
          @unmount-open-product="unmountOpenProduct"
        />

        <div class="deficit-izd__footer" data-testid="DeficitIzd-Main-Footer">
          <YButton
            class="deficit-izd__button"
            :disabled="isDisabledPutIntoProductin"
            data-testid="DeficitIzd-Main-Footer-Button-IntoProduction"
            @click="handlePutIntoProduction"
          >
            Запустить в производство
          </YButton>
        </div>
      </main>

      <ModalDescription
        @close="state.showDescriptionModal = false"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        :data-testid="`DeficitIzd-ModalDescription`"
      />
      <ModalNormTimeOperation
        v-if="state.showNormTimeOperation"
        :key="state.normTimeOperationKey"
        :izdelie="state.selectIzd"
        :type="IzdType.product"
        :data-testid="`DeficitIzd-ModalNormTimeOperation${state.normTimeOperationKey}`"
      />
      <ModalShipmentsToIzed
        :id="state.idForSchipment"
        :type="state.typeForShipment"
        v-if="state.shipmentKey"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`DeficitIzd-ModalShipmentsToIzed${state.idForSchipment}`"
      />
      <ModalProduct
        :id="state.parametrsProduct"
        :key="state.productModalKey"
        v-if="state.parametrsProduct"
        :data-testid="`DeficitIzd-ModalProduct${state.parametrsProduct}`"
      />
      <ModalStartProduction
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        :data-testid="`DeficitIzd-ModalStartProduction`"
        @unmount="unmountStartProduction"
        @unmount-close="unmountCloseStartModal"
      />
      <Loader v-if="state.loader" data-testid="DeficitIzd-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation.vue';
import { reactive, watch, computed, onBeforeMount, onBeforeUnmount } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import {
  EntityTypes,
  IzdType,
  ModelProductDeficit,
  enumDeficit,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import DeficitIzdTable from '@/components/Sclad/DeficitIzd/DeficitIzdTable.vue';
import { useDeficitIzdTable } from '@/components/Sclad/DeficitIzd/extension/use-deficit-izd-table';

const productStore = useProductStore();
const authStore = useAuthStore();

const {
  fetchProductDeficit,
  callPagination,
  state: stateDeficitIzdTable,
  clearPagination
} = useDeficitIzdTable({
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(func: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        state.loader = true;
        try {
          const res = await func(...args);
          return res;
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

const isDisabledPutIntoProductin = computed(
  () => state.toProductionArr.length === 0
);

const state = reactive({
  searchString: '',
  productIds: [],
  shipmentId: null,

  showDescriptionModal: false,
  description: '',

  shipmentKey: null,

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  parametrs: null,
  isShowStartModal: false,

  selectIzd: null,

  loader: false,

  idForSchipment: null,
  typeForShipment: null,
  toProductionArr: [],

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
      type: 'green'
    },
    {
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ],
  parametrsProduct: null,
  productModalKey: random(1, 999),
  allProduct: computed<ModelProductDeficit[]>(() => productStore.allProduct),

  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'deficitProduction',
      true
    )
  ),
  isShowShipments: false
});

const unmountSelect = (ids: ModelProductDeficit[]): void => {
  state.toProductionArr = ids;
};

const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitIzdTable.searchString = value;
};

const unmountOpenDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

const unmountOpenOrder = (id: number): void => {
  state.typeForShipment = EntityTypes.product;
  state.idForSchipment = id;
  state.shipmentKey = random(1, 999);
};

const unmountOpenProduct = (id: number): void => {
  state.parametrsProduct = id;
  state.productModalKey = random(1, 999);
};

const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

// Меняем параметры с учетом заказа
const unmountStartProduction = (data: ModelProductDeficit) => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};
watch(
  () => state.selectEnumStatus,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPagination();
      await fetchProductDeficit();
    }
  }
);

watch(
  () => state.selectEnumDeficit,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPagination();
      await fetchProductDeficit();
    }
  }
);

const handlePutIntoProduction = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Изделие', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.product
  };

  state.isShowStartModal = true;
};
const selectFilter = (
  select: string,
  value: statusWorkingsDeficit | enumDeficit
): void => {
  if (value.length > 0) {
    state[select] = value[0];
  } else {
    if (Object.values(enumDeficit).some(val => val === value)) {
      state[select] = enumDeficit.all;
    } else {
      state[select] = statusWorkingsDeficit.all;
    }
  }
  clearPagination();
  fetchProductDeficit().catch(error => {
    console.error(error);
  });
};

onBeforeMount(async () => {
  productStore.clearProduct();
  await fetchProductDeficit();
});

onBeforeUnmount(() => {
  productStore.clearProduct();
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
.header_block {
  display: flex;
  align-items: center;
}
th {
  font-size: 11px;
}
td {
  padding: 0px;
}

.min_width-120 {
  word-break: normal;
  hyphens: auto;
  width: 120px;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 67vh;
  overflow: scroll;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.deficit-izd__filterTable {
  width: 463px;
  flex-shrink: 0;
  --order-filter-table-height: calc(100vh - 384px);
}

/*  */

.deficit-izd {
  width: 100%;
}
.deficit-izd__content {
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

.deficit-izd:has(.order-filter_open) .deficit-izd__content {
  grid-template-areas:
    'order filter'
    'order table'
    'footer footer';
}

.deficit-izd__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 326px);
}

.deficit-izd__filters {
  display: flex;
  gap: 10px;
}

.deficit-izd__filter-tag {
  grid-area: filter;
}

.deficit-izd__table {
  width: 100%;
  height: calc(100vh - 273px);
  padding: 10px;
  overflow: auto;
  grid-area: table;
  background-color: var(--white);
}

.deficit-izd__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
}

button.deficit-izd__button {
  padding: 11.5px 13px;
}
</style>
