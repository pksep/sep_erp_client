<template>
  <YModal :open="state.openModal" @close="destroyModalF()" class="old-modals">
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
    <Loader
      v-if="state.loader"
      data-testid="ModalWorker-StockOrderModal-Loader"
    />
  </YModal>
  <ModalConfirm
    :open="state.banDialogOpen"
    data-testid="ModalWorker-StockOrderModal-ModalConfirm"
    @unmount-close="() => (state.banDialogOpen = false)"
    @unmount-confirm="archeves"
  >
    <template #title>Архив</template>

    <template #default>
      При переносе в архив задачу склада будут списаны отметки о выполнении.
      Подтвердить?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import ModalEditTreatment from '@/components/Sclad/ModalEditTreatment.vue';
import { onMounted, reactive } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalStockOrderProps } from '@/components/Sclad/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';

const stockOrderStore = useStockOrderStore();

const emits = defineEmits([
  'unmountDeleteStockOrder',
  'unmountUpdateTreatment',
  'unmountDeleteTreatment'
]);

const props = withDefaults(defineProps<IModalStockOrderProps>(), {});

const state = reactive({
  dateOrder: '',
  numberOrder: '',
  description: '',
  banDialogOpen: false,
  komplect: [],
  middewareKomplect: [],
  stockOrder: null,
  openModal: false,

  typeTreatment: null,
  treatment: null,
  treatmentKey: random(1, 999),
  loader: false
});

const unmountTreatment = (treatment: any): void => {
  if (treatment && state.treatment) {
    state.treatment.count_shipments =
      treatment.count_shipments || state.treatment.count_shipments;
  }

  state.treatment = null;
  state.typeTreatment = null;
};

const destroyModalF = (): void => {
  state.openModal = false;
};

const openConfirm = () => {
  state.banDialogOpen = true;
};

const archiveStockOrderItem = async (stockOrderItem: any): Promise<void> => {
  const res = await stockOrderStore.fetchStockOrderItemDelete(
    stockOrderItem.id
  );

  if (!res) return showMessage('', 'Произошла ошибка', 'e');

  state.komplect = state.komplect.filter(el => el.id !== stockOrderItem.id);
  emits('unmountDeleteTreatment', stockOrderItem.id);
  return showMessage('', 'Закакз склада перенесен в архив', 's');
};

const editWorksType = (work: any): void => {
  state.treatment = work;
  state.typeTreatment = work.type;
  state.treatmentKey = random(1, 999);
};

const init = (): void => {
  state.dateOrder = dateToFormat(state.stockOrder.date_order);
  state.numberOrder = state.stockOrder.number_order;
  state.description = state.stockOrder.description;

  state.komplect = state.stockOrder.items;
};

const archeves = async (): Promise<void> => {
  if (!state.stockOrder.id) return;

  state.loader = true;
  const res = await stockOrderStore.fetchBannedStockOrder(state.stockOrder.id);
  state.loader = false;

  if (!res) showMessage('', 'Произошла ошибка...', 'e');
  if (!state.stockOrder.ban) {
    stockOrderStore.deleteOneStockOrder(state.stockOrder.id);
  }

  showMessage('', 'Заказ склада перенесен в архив', 's');

  emits('unmountDeleteStockOrder', state.stockOrder.id);
  destroyModalF();
};

const keySearch = (str: string): void => {
  if (!str) state.komplect = state.middewareKomplect;
  if (state.middewareKomplect.length == 0)
    state.middewareKomplect = state.komplect;

  state.komplect = state.middewareKomplect.filter(stockOrder => {
    const entity = stockOrder?.product || stockOrder?.cbed || stockOrder?.detal;

    if (!entity) return false;

    return (
      entity.designation.slice(0, str.length).toLowerCase() ==
        str.toLowerCase() ||
      entity.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
    );
  });
};

onMounted(async () => {
  if (!props.selectStockOrderId) return destroyModalF();

  state.loader = true;
  const stokOrder = await stockOrderStore.fetchOneStockOrder(
    props.selectStockOrderId
  );
  state.loader = false;

  if (!stokOrder) return destroyModalF();
  state.stockOrder = stokOrder;
  state.openModal = true;
  init();
});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block input {
  width: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}
</style>
