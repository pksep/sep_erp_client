<template>
  <ModalRight class="modal-worker" v-bind="props" @unmount-close="unmountClose">
    <template #title> {{ titleLabel }} </template>

    <template #default>
      <div class="modal-worker__content">
        <div class="modal-worker__headers">
          <div class="modal-worker__label">
            Дата заказа:
            <span class="modal-worker__label-span">{{ state.dateOrder }}</span>

            <CopyIcon :content="state.dateOrder" />
          </div>

          <div class="modal-worker__label">
            № заказа:
            <span class="modal-worker__label-span">
              {{ state.numberOrder }}
            </span>

            <CopyIcon :content="state.numberOrder" />
          </div>
        </div>

        <div class="modal-worker__block">
          <div class="modal-worker__block-title">Комплектация (Сборки)</div>

          <TableStockOrderItems
            :items="state.komplect"
            :number-order="state.numberOrder"
            :is-edit
            class="modal-worker__table"
            @unmount-select="unmountSelectedItems"
            @unmount-search="unmountSearchItems"
          />

          <YButton
            v-if="isEdit"
            :disabled="!isSelctedItems"
            class="modal-worker__button"
            @click="handleArchiveItems"
          >
            <template #left-icon>
              <YIcon
                class="modal-worker__icon"
                :width="16"
                :height="16"
                name="archive"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>

        <div class="modal-worker__block">
          <div class="modal-worker__block-title">Описание/Примечание</div>

          <YTextarea
            v-model="state.description"
            class="modal-worker__textarea"
            :placeholder="textareaPlaceholder"
            :readonly="!isEdit"
            type="minor"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-worker__buttons">
        <template v-if="!isEdit">
          <YButton
            class="modal-worker__button"
            type="outline"
            autofocus
            @click="unmountClose"
          >
            <td
              class="center"
              data-testid="ModalWorker-StockOrderModal-TableRowOrderNumberCell"
            >
              {{ state.numberOrder + '_' + item.id }}
            </td>
            <td v-if="item.detal">{{ item.detal?.designation }}</td>
            <td v-if="item.cbed">{{ item.cbed?.designation }}</td>
            <td v-if="item.product">{{ item.product?.designation }}</td>
            <td v-if="item.detal">
              {{ item.detal?.name }}
              <DiscontinuedIcon v-if="item.detal?.discontinued" />
            </td>
            <td v-if="item.cbed">
              {{ item.cbed?.name }}
              <DiscontinuedIcon v-if="item.cbed?.discontinued" />
            </td>
            <td v-if="item.product">
              {{ item.product?.name }}
              <DiscontinuedIcon v-if="item.product?.discontinued" />
            </td>
            <td
              class="center"
              data-testid="ModalWorker-StockOrderModal-TableRowTaskQuantityCell"
            >
              {{ item.count_shipments }}
            </td>
            <td
              class="center"
              data-testid="ModalWorker-StockOrderModal-TableRowCompletedQuantityCell"
            >
              {{ item.count_create }}
            </td>
            <td
              class="checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
              data-testid="ModalWorker-StockOrderModal-TableRowArchiveCell"
            >
              <p
                class="checkbox_block_del"
                @click="archiveStockOrderItem(item)"
                data-testid="ModalWorker-StockOrderModal-TableRowArchiveCheckbox"
              ></p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div
      class="container__out-btn-control"
      data-testid="ModalWorker-StockOrderModal-ButtonControl"
    >
      <div
        class="btn-control out-btn-control wh_20p"
        v-if="props.typeOpen != 'read'"
        data-testid="ModalWorker-StockOrderModal-ButtonContainer"
      >
        <button
          class="btn-status"
          @click="
            () => {
              destroyModalF();
            }
          "
          data-testid="ModalWorker-StockOrderModal-CancelButton"
        >
          Отмена
        </button>
        <button
          v-if="!state.stockOrder?.ban"
          class="btn-status btn-black"
          @click="openConfirm"
          data-testid="ModalWorker-StockOrderModal-ArchiveButton"
        >
          <template #title>Архив</template>

          <template #default>
            {{ state.confirmLabel }}
          </template>
        </ModalConfirm>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { computed, reactive, watch } from 'vue';
import {
  IModalStockOrderEmit,
  IModalStockOrderProps,
  TModalStockOrderType
} from '@/components/Sclad/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { useStockOrderStore } from '@/stores/stock-order';
import { IStockOrderWithItems } from '@/stores/interfaces/stock-order';
import { dateToFormat, ModelStockOrderItem } from '@sep-erp-server/zod-shared';
import TableStockOrderItems from '@/components/Sclad/TableStockOrderItems.vue';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';

const stockOrderStore = useStockOrderStore();

const props = withDefaults(defineProps<IModalStockOrderProps>(), {
  type: 'show',
  width: '771px'
});
const emit = defineEmits<IModalStockOrderEmit>();

const titleLabel = computed(() =>
  state.type === 'show' ? 'Заказ' : 'Редактирование заказа'
);
const textareaPlaceholder = computed(() =>
  isEdit.value ? 'Введите описание/примечание' : 'Отсутствует'
);

const isEdit = computed(() => state.type === 'edit');
const isSelctedItems = computed(() => state.selectedItemIds.length !== 0);

const state = reactive<{
  type: TModalStockOrderType;
  loader: boolean;
  stockOrder: IStockOrderWithItems | null;
  dateOrder: string;
  numberOrder: string;
  description: string;
  komplect: ModelStockOrderItem[];
  selectedItemIds: number[];
  unstageArchiveIds: number[];
  confirmLabel: string;
  isShowConfirm: boolean;
  confirmFunction: () => Promise<void> | null;
  searchString: string;
}>({
  type: props.type,
  loader: false,
  stockOrder: null,
  dateOrder: '',
  description: '',
  komplect: [],
  numberOrder: '',
  selectedItemIds: [],
  unstageArchiveIds: [],
  confirmLabel: '',
  isShowConfirm: false,
  confirmFunction: null,
  searchString: ''
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountSelectedItems = (ids: number[]): void => {
  state.selectedItemIds = ids;
};

const unmountSearchItems = async (search: string): Promise<void> => {
  state.searchString = search;

  state.stockOrder = await getStockOrder();

  init();
};

const handleArchiveItems = (): void => {
  state.confirmLabel = 'Вы уверены, что хотите перенести выбранное в архив?';
  state.confirmFunction = handleConfirmArchiveItems;
  showConfirm();
};

const handleArchiveOrder = (): void => {
  state.confirmLabel = 'Вы уверены, что хотите перенести в архив весь заказ?';
  state.confirmFunction = handleArcheveStockOrder;
  showConfirm();
};

const handleConfirmArchiveItems = async (): Promise<void> => {
  state.komplect.forEach(item => {
    if (state.selectedItemIds.includes(item.id)) {
      state.unstageArchiveIds.push(item.id);

      item.ban = true;
    }
  });

  state.selectedItemIds = [];

  hideConfirm();
};

const handleClickEdit = (): void => {
  state.type = 'edit';
};

const handleCancelEdit = (): void => {
  reset();
  state.type = 'show';
};

const handleSave = async (): Promise<void> => {
  state.loader = true;
  await Promise.allSettled([arhciveStockOrderItems(), updateStockOrder()]);

  state.stockOrder = await getStockOrder();
  state.loader = false;

  reset();
  state.type = 'show';
};

const showConfirm = (): void => {
  state.isShowConfirm = true;
};

const hideConfirm = (): void => {
  state.isShowConfirm = false;
};

const archiveStockOrderItem = async (
  item: ModelStockOrderItem
): Promise<void> => {
  try {
    await stockOrderStore.fetchStockOrderItemDelete(item.id);
  } catch (error) {
    throw new Error('Произошла ошибка');
  }
};

const handleArcheveStockOrder = async (): Promise<void> => {
  if (!state.stockOrder.id) return;

  state.loader = true;
  const res = await stockOrderStore.fetchBannedStockOrder(state.stockOrder.id);
  state.loader = false;

  if (!res) showMessage('', 'Произошла ошибка...', 'e');
  if (!state.stockOrder.ban) {
    stockOrderStore.deleteOneStockOrder(state.stockOrder.id);
  }

  showMessage('', 'Заказ склада перенесен в архив', 's');

  emit('unmount-delete-stock-order', state.stockOrder.id);
  hideConfirm();
};

const arhciveStockOrderItems = async (): Promise<void> => {
  const promises = [];

  state.stockOrder.items.forEach(item => {
    if (state.unstageArchiveIds.includes(item.id)) {
      promises.push(archiveStockOrderItem(item));
    }
  });

  try {
    await Promise.all(promises);

    init();
  } catch (error) {
    showMessage(
      '',
      'Произошла ошибка при переносе элементов сборки в архив',
      'e'
    );
  }
};

const updateStockOrder = async (): Promise<void> => {
  const res = await stockOrderStore.fetchUpdateStockOrder(props.stockOrderId, {
    description: state.description
  });

  if (res) {
    state.stockOrder.description = res.description;
  }
};

const getStockOrder = async (): Promise<IStockOrderWithItems> => {
  const stokOrder = await stockOrderStore.fetchOneStockOrder({
    id: props.stockOrderId,
    itemsSearchString: state.searchString
  });

  return stokOrder;
};

const setUnstageArcgive = (): void => {
  state.komplect.forEach(item => {
    if (state.unstageArchiveIds.includes(item.id)) item.ban = true;
  });
};

const init = (): void => {
  state.dateOrder = dateToFormat(state.stockOrder.date_order);
  state.numberOrder = state.stockOrder.number_order;

  state.komplect = state.stockOrder.items;

  setUnstageArcgive();
};

const resetUnstageArchive = (): void => {
  state.komplect.forEach(item => {
    if (state.unstageArchiveIds.includes(item.id)) item.ban = false;
  });
};

const reset = (): void => {
  state.selectedItemIds = [];

  resetUnstageArchive();
  state.unstageArchiveIds = [];

  state.komplect = state.stockOrder?.items || [];
  state.description = state.stockOrder?.description || '';
  state.searchString = '';
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.stockOrderId) return unmountClose();
      state.loader = true;
      const stokOrder = await getStockOrder();
      state.loader = false;
      if (!stokOrder) return unmountClose();
      state.stockOrder = stokOrder;
      reset();
      init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-worker__content,
.modal-worker__block,
.modal-worker__headers {
  display: flex;
  flex-direction: column;
}

.modal-worker__content {
  gap: 20px;
}

.modal-worker__headers {
  gap: 15px;
}

.modal-worker__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
  color: var(--blue1);
}

.modal-worker__label-span {
  color: var(--black3);
}

.modal-worker__block {
  gap: 10px;
}
.modal-worker__block-title {
  font-size: 18px;
}

.modal-worker__buttons {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 20px;
}

button.modal-worker__button {
  gap: 10px;
}

.modal-worker__button_right {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
}

.modal-worker__table {
  max-height: calc(100vh - 520px);
}

.modal-worker__block button.modal-worker__button {
  padding: 12px 13px;
  align-self: flex-end;
}

.modal-worker__copy {
  cursor: pointer;
}

:deep(.modal-worker__copy:hover path) {
  fill: var(--blue1);
}
</style>
