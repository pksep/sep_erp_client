<template>
  <!-- <YModal :open="state.openModal" @close="destroyModalF()" class="old-modals">
    <h3 data-testid="ModalWorker-StockOrderModal-Heading">Заказ</h3>
    <div class="block" data-testid="ModalWorker-StockOrderModal-Block">
      <p
        class="tooltip"
        data-testid="ModalWorker-StockOrderModal-TooltipOrderDate"
      >
        <span data-testid="ModalWorker-StockOrderModal-OrderDate">
          Дата заказа:
          <span style="font-weight: bold">{{ state.dateOrder }}</span>
        </span>
      </p>
      <p
        class="tooltip"
        data-testid="ModalWorker-StockOrderModal-TooltipOrderNumber"
      >
        <span data-testid="ModalWorker-StockOrderModal-OrderNumber">
          № Заказа:
          <span style="font-weight: bold">{{ state.numberOrder }}</span>
        </span>
      </p>
    </div>
    <div data-testid="ModalWorker-StockOrderModal-Note">
      <h3>Примечание</h3>
      <textarea
        maxlength="250"
        v-model="state.description"
        data-testid="ModalWorker-StockOrderModal-NoteTextarea"
      ></textarea>
    </div>
    <div data-testid="ModalWorker-StockOrderModal-Complectation">
      <h3 data-testid="ModalWorker-StockOrderModal-ComplectationHeading">
        Комплектация ({{
          state.stockOrder?.type === 'metall' ? 'Металлообработки' : 'Сборки'
        }})
      </h3>
      <table data-testid="ModalWorker-StockOrderModal-Table">
        <tbody
          class="fixed_table_85"
          data-testid="ModalWorker-StockOrderModal-TableBody"
        >
          <tr data-testid="ModalWorker-StockOrderModal-TableHeaderRow">
            <th data-testid="ModalWorker-StockOrderModal-OrderNumberColumn">
              № Заказа
            </th>
            <th data-testid="ModalWorker-StockOrderModal-DesignationColumn">
              Обозначение
            </th>
            <th data-testid="ModalWorker-StockOrderModal-NameColumn">
              Наименование
            </th>
            <th data-testid="ModalWorker-StockOrderModal-TaskQuantityColumn">
              Кол-во в задании
            </th>
            <th
              data-testid="ModalWorker-StockOrderModal-CompletedQuantityColumn"
            >
              Кол-во сделанных
            </th>
            <th data-testid="ModalWorker-StockOrderModal-ArchiveColumn">
              В архив
            </th>
          </tr>
        </tbody>
        <thead data-testid="ModalWorker-StockOrderModal-SearchRow">
          <tr data-testid="ModalWorker-StockOrderModal-SearchCell">
            <th colspan="6">
              <Search
                :placeholder="'Поиск по артиклу и наименованию'"
                @unmount="keySearch"
                data-testid="ModalWorker-StockOrderModal-SearchInput"
              />
            </th>
          </tr>
        </thead>
        <tbody data-testid="ModalWorker-StockOrderModal-TableBodyRows">
          <tr
            v-for="item of state.komplect"
            :key="item.id"
            class="td-row"
            @dblclick="editWorksType(item)"
            data-testid="ModalWorker-StockOrderModal-TableRow-{item.id}"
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
            <td v-if="item.detal">{{ item.detal?.name }}</td>
            <td v-if="item.cbed">{{ item.cbed?.name }}</td>
            <td v-if="item.product">{{ item.product?.name }}</td>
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
          @click="archeves"
          data-testid="ModalWorker-StockOrderModal-ArchiveButton"
        >
          В Архив
        </button>
      </div>
    </div>
    <ModalEditTreatment
      v-if="state.treatment"
      :type_treatment="state.typeTreatment"
      :treatment="state.treatment"
      :key="state.treatmentKey"
      @unmount_treatment="unmountTreatment"
      :data-testid="`ModalWorker-StockOrderModal-ModalEditTreatment${state.treatment}`"
    />
    
  </YModal> -->

  <ModalRight class="modal-worker" v-bind="props" @unmount-close="unmountClose">
    <template #title> {{ titleLabel }} </template>

    <template #default>
      <div class="modal-worker__content">
        <div class="modal-worker__headers">
          <div class="modal-worker__label">
            Дата заказа:
            <span class="modal-worker__label-span">{{ state.dateOrder }}</span>
          </div>

          <div class="modal-worker__label">
            № заказа:
            <span class="modal-worker__label-span">{{
              state.numberOrder
            }}</span>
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
            Отменить
          </YButton>

          <YButton class="modal-worker__button">
            <template #left-icon>
              <YIcon name="archive" :width="16" :height="16" />
            </template>

            <template #default>Архив</template>
          </YButton>

          <YButton
            class="modal-worker__button modal-worker__button_right"
            type="outline"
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
            @click="handleCancelEdit"
          >
            Отменить
          </YButton>

          <YButton class="modal-worker__button" @click="handleSave">
            Сохранить
          </YButton>
        </template>

        <Loader
          v-if="state.loader"
          data-testid="ModalWorker-StockOrderModal-Loader"
        />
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
}>({
  type: props.type,
  loader: false,
  stockOrder: null,
  dateOrder: '',
  description: '',
  komplect: [],
  numberOrder: '',
  selectedItemIds: [],
  unstageArchiveIds: []
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountSelectedItems = (ids: number[]): void => {
  state.selectedItemIds = ids;
};

const handleArchiveItems = async (): Promise<void> => {
  state.komplect.forEach(item => {
    if (state.selectedItemIds.includes(item.id)) {
      state.unstageArchiveIds.push(item.id);
      state.komplect = state.komplect.filter(el => el.id !== item.id);
    }
  });
};

const handleClickEdit = (): void => {
  state.type = 'edit';
};

const handleCancelEdit = (): void => {
  reset();
  state.type = 'show';
};

const handleSave = async (): Promise<void> => {
  await arhciveStockOrderItems();

  reset();
  state.type = 'show';
};

// const unmountTreatment = (treatment: any): void => {
//   if (treatment && state.treatment) {
//     state.treatment.count_shipments =
//       treatment.count_shipments || state.treatment.count_shipments;
//   }

//   state.treatment = null;
//   state.typeTreatment = null;
// };

// const destroyModalF = (): void => {
//   state.openModal = false;
// };

const archiveStockOrderItem = async (
  item: ModelStockOrderItem
): Promise<void> => {
  try {
    const res = await stockOrderStore.fetchStockOrderItemDelete(item.id);

    if (res) {
      state.stockOrder.items = state.stockOrder.items.filter(
        el => el.id !== item.id
      );
    } else {
      throw new Error('Произошла ошибка');
    }
  } catch (error) {
    throw new Error('Произошла ошибка');
  }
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
  } catch (error) {
    showMessage(
      '',
      'Произошла ошибка при переносе элементов сборки в архив',
      'e'
    );
  }
};

// const editWorksType = (work: any): void => {
//   state.treatment = work;
//   state.typeTreatment = work.type;
//   state.treatmentKey = random(1, 999);
// };

const init = (): void => {
  state.dateOrder = dateToFormat(state.stockOrder.date_order);
  state.numberOrder = state.stockOrder.number_order;
  state.description = state.stockOrder.description;

  state.komplect = state.stockOrder.items;
};

const reset = (): void => {
  state.selectedItemIds = [];
  state.unstageArchiveIds = [];
  state.komplect = state.stockOrder.items;
};

// const archeves = async (): Promise<void> => {
//   if (!state.stockOrder.id) return;

//   state.loader = true;
//   const res = await stockOrderStore.fetchBannedStockOrder(state.stockOrder.id);
//   state.loader = false;

//   if (!res) showMessage('', 'Произошла ошибка...', 'e');
//   if (!state.stockOrder.ban) {
//     stockOrderStore.deleteOneStockOrder(state.stockOrder.id);
//   }

//   showMessage('', 'Заказ склада перенесен в архив', 's');

//   emits('unmountDeleteStockOrder', state.stockOrder.id);
//   destroyModalF();
// };

// const keySearch = (str: string): void => {
//   if (!str) state.komplect = state.middewareKomplect;
//   if (state.middewareKomplect.length == 0)
//     state.middewareKomplect = state.komplect;

//   state.komplect = state.middewareKomplect.filter(stockOrder => {
//     const entity = stockOrder?.product || stockOrder?.cbed || stockOrder?.detal;

//     if (!entity) return false;

//     return (
//       entity.designation.slice(0, str.length).toLowerCase() ==
//         str.toLowerCase() ||
//       entity.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
//     );
//   });
// };

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.selectStockOrderId) return unmountClose();
      state.loader = true;
      const stokOrder = await stockOrderStore.fetchOneStockOrder(
        props.selectStockOrderId,
        false
      );
      state.loader = false;
      if (!stokOrder) return unmountClose();
      state.stockOrder = stokOrder;
      init();
    }
  }
);
</script>

<style scoped>
.modal-worker {
}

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
}

.modal-worker__textarea {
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
  height: 476px;
}

.modal-worker__block button.modal-worker__button {
  padding: 12px 13px;
  align-self: flex-end;
}
</style>
