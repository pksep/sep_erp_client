<template>
  <ModalRight
    class="modal-worker"
    v-bind="props"
    :open="state.openModal"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
  >
    <template #title> {{ titleLabel }} </template>

    <template #default>
      <div
        class="modal-worker__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <div
          class="modal-worker__headers"
          :data-testid="`${props.dataTestid}-Content-Headers`"
        >
          <div
            class="modal-worker__label"
            :data-testid="`${props.dataTestid}-Content-Headers-Label`"
          >
            Дата заказа:
            <span
              class="modal-worker__label-span"
              :data-testid="`${props.dataTestid}-Content-Headers-Label-Span`"
              >{{ state.dateOrder }}</span
            >

            <CopyIcon
              :content="state.dateOrder"
              :data-testid="`${props.dataTestid}-Content-Headers-Label-Copy`"
            />
          </div>

          <div
            class="modal-worker__label"
            :data-testid="`${props.dataTestid}-Content-Headers-LabelOrder`"
          >
            № заказа:
            <span
              class="modal-worker__label-span"
              :data-testid="`${props.dataTestid}-Content-Headers-LabelOrder-Span`"
            >
              {{ state.numberOrder }}
            </span>

            <CopyIcon
              :content="state.numberOrder"
              :data-testid="`${props.dataTestid}-Content-Headers-LabelOrder-Copy`"
            />
          </div>
        </div>

        <div
          class="modal-worker__block"
          :data-testid="`${props.dataTestid}-Content-BlockTable`"
        >
          <div
            class="modal-worker__block-title"
            :data-testid="`${props.dataTestid}-Content-BlockTable-Title`"
          >
            Комплектация ({{ entityLabel }})
          </div>

          <TableStockOrderItems
            :items="state.komplect"
            :number-order="state.numberOrder"
            :is-edit
            class="modal-worker__table"
            :data-testid="`${props.dataTestid}-Content-BlockTable-Table`"
            @unmount-select="unmountSelectedItems"
            @unmount-search="unmountSearchItems"
          />

          <YButton
            v-if="isEdit"
            class="modal-worker__button"
            :disabled="!isSelctedItems"
            :data-testid="`${props.dataTestid}-Content-BlockTable-Archive`"
            @click="handleArchiveItems"
          >
            <template #left-icon>
              <YIcon
                class="modal-worker__icon"
                name="archive"
                :width="16"
                :height="16"
                :data-testid="`${props.dataTestid}-Content-BlockTable-Archive-Icon`"
              />
            </template>

            <template #default>Архив</template>
          </YButton>
        </div>

        <div
          class="modal-worker__block"
          :data-testid="`${props.dataTestid}-Content-BlockDescription`"
        >
          <div
            class="modal-worker__block-title"
            :data-testid="`${props.dataTestid}-Content-BlockDescription-Title`"
          >
            Описание/Примечание
          </div>

          <YTextarea
            v-model="state.description"
            class="modal-worker__textarea"
            type="minor"
            :placeholder="textareaPlaceholder"
            :readonly="!isEdit"
            :data-testid="`${props.dataTestid}-Content-BlockDescription-Textarea`"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-worker__buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <template v-if="!isEdit">
          <YButton
            class="modal-worker__button"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Buttons-ButtonCancel`"
            @click="unmountClose"
          >
            Отменить
          </YButton>

          <YButton
            class="modal-worker__button"
            :data-testid="`${props.dataTestid}-Buttons-ButtonArchive`"
            @click="handleArchiveOrder"
          >
            <template #left-icon>
              <YIcon name="archive" :width="16" :height="16" />
            </template>

            <template #default>Архив</template>
          </YButton>

          <YButton
            class="modal-worker__button modal-worker__button_right"
            type="outline"
            :data-testid="`${props.dataTestid}-Buttons-ButtonEdit`"
            @click="handleClickEdit"
          >
            <template #left-icon>
              <YIcon name="editing" :width="16" :height="16" />
            </template>

            <template #default>Редактировать</template>
          </YButton>
        </template>

        <template v-else>
          <YButton
            class="modal-worker__button"
            type="outline"
            :data-testid="`${props.dataTestid}-Buttons-ButtonCancel`"
            @click="handleCancelEdit"
          >
            Отменить
          </YButton>

          <YButton
            class="modal-worker__button"
            :data-testid="`${props.dataTestid}-Buttons-ButtonSave`"
            @click="handleSave"
          >
            Сохранить
          </YButton>
        </template>

        <Loader
          v-if="state.loader"
          :data-testid="`${props.dataTestid}-Loader`"
        />

        <ModalConfirm
          :open="state.isShowConfirm"
          @unmount-close="hideConfirm"
          @unmount-confirm="unmountConfirmArcive"
          data-testid="ModalConfirm"
        >
          <template #title>
            <div :data-testid="`${props.dataTestid}-ConfirmTitle`">Архив</div>
          </template>

          <template #default>
            <div :data-testid="`${props.dataTestid}-ConfirmContent`">
              {{ state.confirmLabel }}
            </div>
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
import {
  dateToFormat,
  ModelStockOrderItem,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import TableStockOrderItems from '@/components/Sclad/TableStockOrderItems.vue';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';

const stockOrderStore = useStockOrderStore();

const props = withDefaults(defineProps<IModalStockOrderProps>(), {
  type: 'show',
  width: '771px',
  dataTestid: 'ModalWorker'
});
const emit = defineEmits<IModalStockOrderEmit>();

const titleLabel = computed(() =>
  state.type === 'show' ? 'Заказ' : 'Редактирование заказа'
);

const unmountConfirmArcive = async (): Promise<void> => {
  if (state.confirmFunction) await state.confirmFunction();
};

const entityLabel = computed(() =>
  state.entityType === StockOrderType.ass ? 'Сборки' : 'Металлообработки'
);

const textareaPlaceholder = computed(() =>
  isEdit.value ? 'Введите описание/примечание' : 'Отсутствует'
);

const isEdit = computed(() => state.type === 'edit');
const isSelctedItems = computed(() => state.selectedItemIds.length !== 0);

const state = reactive<{
  type: TModalStockOrderType;
  loader: boolean;
  openModal: boolean;
  stockOrder: IStockOrderWithItems | null;
  dateOrder: string;
  numberOrder: string;
  description: string;
  komplect: ModelStockOrderItem[];
  selectedItemIds: number[];
  unstageArchiveIds: number[];
  confirmLabel: string;
  isShowConfirm: boolean;
  entityType: StockOrderType;
  confirmFunction: () => Promise<void> | null;
  searchString: string;
}>({
  type: props.type,
  loader: false,
  stockOrder: null,
  openModal: false,
  dateOrder: '',
  description: '',
  komplect: [],
  numberOrder: '',
  selectedItemIds: [],
  unstageArchiveIds: [],
  confirmLabel: '',
  entityType: StockOrderType.ass,
  isShowConfirm: false,
  confirmFunction: null,
  searchString: ''
});

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.openModal = true;
      if (!props.stockOrderId) return unmountClose();
      state.loader = true;
      const stokOrder = await getStockOrder();
      state.entityType = stokOrder.type;
      state.loader = false;
      if (!stokOrder) return unmountClose();
      state.stockOrder = stokOrder;
      reset();
      init();
    } else {
      state.openModal = false;
      reset();
    }
  }
);

const unmountClose = (): void => {
  emit('unmount-close');
  state.openModal = false;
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

const closeModal = (): void => {
  state.openModal = false;
};

const handleConfirmArchiveItems = async (): Promise<void> => {
  state.komplect.forEach(item => {
    if (state.selectedItemIds.includes(item.id)) {
      state.unstageArchiveIds.push(item.id);

      item.ban = true;
    }
  });

  state.selectedItemIds = [];

  if (state.komplect?.length === state.unstageArchiveIds?.length) {
    emit('unmount-delete-stock-order', state.stockOrder.id);
    closeModal();
  }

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
  closeModal();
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
    itemsSearchString: state.searchString,
    light: false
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
  state.type = 'show';
};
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
  min-height: 250px;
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
