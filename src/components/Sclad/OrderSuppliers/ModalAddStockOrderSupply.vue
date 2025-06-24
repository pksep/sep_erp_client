<template>
  <TemplateModalOrderSuppliers
    v-bind="props"
    :loader="state.loader"
    :action-disabled="saveDisabled"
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
              class="modal-add-stock-order-supply__table"
              :type="typeItem"
              :items="stateTable.items"
              :hided-ids="choosedIds"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectRemain"
            />
          </ContrastBlock>

          <YButton
            class="modal-add-stock-order-supply__button"
            size="small"
            :disabled="!isSelectedItems"
            @click="handleClickChoose"
          >
            Выбрать
          </YButton>
        </div>

        <div
          v-if="state.choosedItems.length > 0"
          class="modal-add-stock-order-supply__block"
        >
          <h4 class="modal-add-stock-order-supply__block-title">
            Выбранные позиции
          </h4>

          <StockChoosedOrderSupplyTable
            :items="state.choosedItems"
            :type="typeItem"
            class="modal-add-stock-order-supply__choosed-table"
            @unmount-delete-item="unmountDeleteChoosedItem"
          />
        </div>
      </div>
    </template>
  </TemplateModalOrderSuppliers>
</template>

<script setup lang="ts">
import useStockOrderSupplyTable from '@/components/Sclad/OrderSuppliers/extensions/use-stock-order-supply-table';
import {
  IModalAddStockOrderSupplyProps,
  IStockOrderSupplyChoosedItem
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import StockChoosedOrderSupplyTable from '@/components/Sclad/OrderSuppliers/StockChoosedOrderSupplyTable.vue';
import StockOrderSupplyTable from '@/components/Sclad/OrderSuppliers/StockOrderSupplyTable.vue';
import TemplateModalOrderSuppliers from '@/components/Sclad/OrderSuppliers/TemplateModalOrderSuppliers.vue';
import { useAuthStore } from '@/stores/auth';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { EntityTypes } from '@sep-erp-server/zod-shared';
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

// Доступ пользователя
const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'orderingSuppliers',
    true
  )
);

// Заголовок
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

// выбранны ли элементы
const isSelectedItems = computed<boolean>(
  () => state.selectedItemsId.length > 0
);

// статус возможности запустить производство
const saveDisabled = computed(() => !hasAccess.value);

const choosedIds = computed(() => state.choosedItems.map(item => item.id));

const state = reactive<{
  selectedItemsId: number[];
  choosedItems: IStockOrderSupplyChoosedItem[];
  loader: boolean;
  isShowStartModal: boolean;
}>({
  selectedItemsId: [],
  loader: false,
  isShowStartModal: false,
  choosedItems: []
});

const unmountClose = (): void => emit('unmount-close');
const unmountEndAnimation = (): void => emit('unmount-end-animation');

/**
 * Обрабатывает изменение поиска
 * @param value
 */
const unmountSearch = (value: string): void => {
  stateTable.searchString = value;
};

/**
 * Обрабатывает клик на кнопку "Выбрать"
 * @param selectedItemsId
 */
const unmountSelectRemain = (selectedItemsId: number[]) => {
  state.selectedItemsId = selectedItemsId.filter(item =>
    selectedItemsId.includes(item)
  );
};

/**
 * Удаляет выбранный элемент из списка
 * @param id
 */
const unmountDeleteChoosedItem = (id: number): void => {
  state.choosedItems = state.choosedItems.filter(item => item.id !== id);
  state.selectedItemsId = state.selectedItemsId.filter(
    selectedId => id !== selectedId
  );
};

/**
 * Инициализирует данные в модальном окне
 */

const handleClickChoose = (): void => {
  state.choosedItems = stateTable.items
    .filter(item => state.selectedItemsId.includes(item.id))
    .map(item => ({
      ...item,
      myQuantity: 0
    }));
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
