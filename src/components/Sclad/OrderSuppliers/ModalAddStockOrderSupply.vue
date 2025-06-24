<template>
  <TemplateModalOrderSuppliers
    v-bind="props"
    :loader="state.loader"
    class="modal-add-stock-order-supply"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-close="unmountClose"
  >
    <template #title>{{ titleLabel }}</template>

    <template #default>
      <div class="modal-add-stock-order-supply__main">
        <div class="modal-add-stock-order-supply__table-block">
          <ContrastBlock class="modal-add-stock-order-supply__table-wrapper">
            <StockOrderSupplyTable
              :items="stateTable.items"
              class="modal-add-stock-order-supply__table"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectRemain"
            />
          </ContrastBlock>

          <YButton
            class="modal-add-stock-order-supply__button"
            size="small"
            :disabled="!isSelectedItems"
            @click="handleClickStartProduction"
          >
            Выбрать
          </YButton>
        </div>
      </div>

      <ModalStartProduction
        :acess="hasAccess"
        :parametrs="state.paremetrsForStartProduction"
        :open="state.isShowStartModal"
        :data-testid="`ModalAddOrder-Modals-ModalStartProduction${state.isShowStartModal}`"
        @unmount-save="unmountStartProduction"
        @unmount-close="unmountCloseModal"
      />
    </template>
  </TemplateModalOrderSuppliers>
</template>

<script setup lang="ts">
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import useStockOrderSupplyTable from '@/components/Sclad/OrderSuppliers/extensions/use-stock-order-supply-table';
import { IModalAddStockOrderSupplyProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import StockOrderSupplyTable from '@/components/Sclad/OrderSuppliers/StockOrderSupplyTable.vue';
import TemplateModalOrderSuppliers from '@/components/Sclad/OrderSuppliers/TemplateModalOrderSuppliers.vue';
import { useAuthStore } from '@/stores/auth';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import {
  EntityTypes,
  IzdType,
  ModelProductDeficit
} from '@sep-erp-server/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalAddStockOrderSupply'
});
const authStore = useAuthStore();

const props = defineProps<IModalAddStockOrderSupplyProps>();
const emit = defineEmits<IYModalEmit>();

const {
  callPagination,
  fetchEntities,
  resetFilter,
  state: stateTable
} = useStockOrderSupplyTable(() => props.typeItem, {
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(calle: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        try {
          state.loader = true;
          return calle(...args);
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'orderingSuppliers',
    true
  )
);

const titleLabel = computed<string>(() => {
  switch (props.typeItem) {
    case EntityTypes.detal:
      return 'Создание заказа на металлообработку';

    case EntityTypes.product:
      return 'Создание заказа на сборку';

    case EntityTypes.cbed:
      return 'Создание заказа на сборку';

    default:
      return 'Создание заказа на сборку';
  }
});

const isSelectedItems = computed<boolean>(
  () => state.selectedItemsId.length > 0
);

const state = reactive<{
  selectedItemsId: number[];
  loader: boolean;
  paremetrsForStartProduction: {
    izd: any | ModelProductDeficit;
    type: IzdType;
  } | null;
  isShowStartModal: boolean;
}>({
  selectedItemsId: [],
  loader: false,
  paremetrsForStartProduction: null,
  isShowStartModal: false
});

const unmountClose = (): void => emit('unmount-close');
const unmountEndAnimation = (): void => emit('unmount-end-animation');

/**
 * Обрабатывает изменение поиска
 * @param value \
 */
const unmountSearch = (value: string): void => {
  stateTable.searchString = value;
};

const unmountSelectRemain = (
  selectedItems: { id: number; quantity: number }[]
) => {
  state.selectedItemsId = selectedItems.map(item => item.id);

  let type = IzdType.product;

  switch (props.typeItem) {
    case EntityTypes.cbed:
      type = IzdType.cbed;
      break;

    case EntityTypes.product:
      type = IzdType.product;
      break;

    case EntityTypes.material:
    case EntityTypes.detal:
      type = IzdType.detal;
      break;

    default:
      break;
  }

  const items = stateTable.items
    .filter(item => state.selectedItemsId.includes(item.id))
    .map(item => ({
      ...item,
      myQuantity:
        selectedItems.find(selectedItem => selectedItem.id === item.id)
          .quantity || 0
    }));
  state.paremetrsForStartProduction = {
    type,
    izd: items
  };
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowStartModal = false;
};

const unmountStartProduction = (): void => {};
/**
 * Инициализирует данные в модальном окне
 */

const handleClickStartProduction = (): void => {
  state.isShowStartModal = true;
};

const init = async (): Promise<void> => {
  await fetchEntities();
};

/**
 * Сбрасывает данные в модальном окне
 */
const reset = (): void => {
  resetFilter();
  state.selectedItemsId = [];
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-add-stock-order-supply {
}
.modal-add-stock-order-supply__main,
.modal-add-stock-order-supply__table-block {
  display: flex;
  flex-direction: column;
}

.modal-add-stock-order-supply__main {
  gap: 15px;
}

.modal-add-stock-order-supply__table-block {
  gap: 10px;
}

.modal-add-stock-order-supply__table {
  height: 626px;
}

.modal-add-stock-order-supply__table-block
  .modal-add-stock-order-supply__button {
  align-self: flex-end;
}
</style>
