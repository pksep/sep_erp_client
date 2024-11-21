<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Заказ</h3>
        <div class="block">
          <p class="tooltip">
            <span
              >Дата заказа:
              <span style="font-weight: bold">{{ state.dateOrder }}</span>
            </span>
          </p>
          <p class="tooltip">
            <span
              >№ Заказа:
              <span style="font-weight: bold">{{ state.numberOrder }}</span>
            </span>
          </p>
        </div>
        <div>
          <h3>Примечание</h3>
          <textarea maxlength="250" v-model="state.description"></textarea>
        </div>
        <div>
          <h3>
            Комплектация ({{
              state.stockOrder?.type === 'metall'
                ? 'Металлообработки'
                : 'Сборки'
            }})
          </h3>
          <table>
            <tbody class="fixed_table_85">
              <tr>
                <th>№ Заказа</th>
                <th>Обозначение</th>
                <th>Наименование</th>
                <th>Кол-во в задании</th>
                <th>Кол-во сделанных</th>
                <th>В архив</th>
              </tr>
            </tbody>
            <thead>
              <tr>
                <th colspan="6">
                  <Search
                    :placeholder="'Поиск по Артиклу и Наименованию'"
                    @unmount="keySearch"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item of state.komplect"
                :key="item.id"
                class="td-row"
                @dblclick="editWorksType(item)"
              >
                <td class="center">{{ state.numberOrder + '_' + item.id }}</td>
                <td v-if="item.detal">{{ item.detal?.designation }}</td>
                <td v-if="item.cbed">{{ item.cbed?.designation }}</td>
                <td v-if="item.product">{{ item.product?.designation }}</td>
                <td v-if="item.detal">{{ item.detal?.name }}</td>
                <td v-if="item.cbed">{{ item.cbed?.name }}</td>
                <td v-if="item.product">{{ item.product?.name }}</td>
                <td class="center">{{ item.count_shipments }}</td>
                <td class="center">{{ item.count_create }}</td>
                <td
                  class="checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block_del"
                    @click="archiveStockOrderItem(item)"
                  ></p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control wh_20p"
            v-if="props.typeOpen != 'read'"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Отмена
            </button>
            <button class="btn-status" @click="updateStockOrder">
              Обновить
            </button>
            <button
              v-if="!state.stockOrder?.ban"
              class="btn-status btn-black"
              @click="archeves"
            >
              В Архив
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalEditTreatment
      v-if="state.treatment"
      :type_treatment="state.typeTreatment"
      :treatment="state.treatment"
      :key="state.treatmentKey"
      @unmount_treatment="unmountTreatment"
    />
    <Loader v-if="state.loader" />
  </div>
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
import ModalEditTreatment from '@/components/Sclad/ModalEditTreatment';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalStockOrderProps } from '@/components/Sclad/interfaces/interfaces';

const stockOrderStore = useStockOrderStore();

const emit = defineEmits([
  'unmountDeleteStockOrder',
  'unmountUpdateTreatment',
  'unmountDeleteTreatment',
  'unmount'
]);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalStockOrderProps>(), {});

const state = reactive({
  dateOrder: '',
  numberOrder: '',
  description: '',

  komplect: [],
  middewareKomplect: [],
  stockOrder: null,

  typeTreatment: null,
  treatment: null,
  treatmentKey: random(1, 999),
  loader: false
});

const unmountTreatment = (treatment: any): void => {
  if (treatment && state.treatment) {
    state.stockOrder.items = state.stockOrder.items.map(item =>
      treatment.id === item.id
        ? {
            ...item,
            description: treatment.description,
            count_shipments: treatment.count_shipments
          }
        : item
    );

    stockOrderStore.changeOneStockOrder(state.stockOrder);

    state.treatment.count_shipments =
      treatment.count_shipments || state.treatment.count_shipments;
  }

  state.treatment = null;
  state.typeTreatment = null;
};

const archiveStockOrderItem = async (stockOrderItem: any): Promise<void> => {
  const res = await stockOrderStore.fetchStockOrderItemDelete(
    stockOrderItem.id
  );

  if (!res) return showMessage('', 'Произошла ошибка', 'e');

  state.komplect = state.komplect.filter(el => el.id !== stockOrderItem.id);
  state.stockOrder.items = state.stockOrder.items.filter(
    item => item.id !== stockOrderItem.id
  );

  if (!state.komplect.length) {
    stockOrderStore.deleteOneStockOrder(state.stockOrder.id);
  } else {
    stockOrderStore.changeOneStockOrder(state.stockOrder);
  }

  emit('unmountDeleteTreatment', stockOrderItem.id);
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

const updateStockOrder = async () => {
  state.loader = true;
  await stockOrderStore.updateStockOrder({
    id: state.stockOrder.id,
    description: state.description
  });

  state.loader = false;
  destroyModalF();
};

const archeves = async (): Promise<void> => {
  if (!state.stockOrder.id) return;

  state.loader = true;
  const res = await stockOrderStore.fetchBannedStockOrder(state.stockOrder.id);
  if (!res) showMessage('', 'Произошла ошибка...', 'e');
  if (!state.stockOrder.ban) {
    stockOrderStore.deleteOneStockOrder(state.stockOrder.id);
  }
  state.loader = false;

  showMessage('', 'Заказ склада перенесен в архив', 's');

  emit('unmountDeleteStockOrder', state.stockOrder.id);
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
