<template>
  <div
    class="right-menu-modal"
    data-testid="ModalWorkersForIzd-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalWorkersForIzd-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalWorkersForIzd-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalWorkersForIzd-hiddens">
        <div class="block" data-testid="ModalWorkersForIzd-block">
          <p data-testid="ModalWorkersForIzd-block-oboznachenie">
            <span>Обозначение: </span
            ><strong
              npo-copy
              data-testid="ModalWorkersForIzd-block-oboznachenie-strong"
              >{{ props.izd?.designation }}</strong
            >
          </p>
          <p data-testid="ModalWorkersForIzd-block-naimenovanie">
            <span>Наименование: </span
            ><strong
              npo-copy
              data-testid="ModalWorkersForIzd-block-naimenovanie-strong"
              >{{ props.izd?.name }}</strong
            >
          </p>
          <p data-testid="ModalWorkersForIzd-block-vsego-zakazano">
            <span>Всего заказано: </span
            ><strong
              data-testid="ModalWorkersForIzd-block-vsego-zakazano-strong"
              >{{ state.shipments_kolvo }}</strong
            >
          </p>
          <p data-testid="ModalWorkersForIzd-block-vsego-sdelano">
            <span>Всего Сделано: </span
            ><strong
              data-testid="ModalWorkersForIzd-block-vsego-sdelano-strong"
              >{{ state.create_kolvo }}</strong
            >
          </p>
        </div>
        <h3 v-if="state.type" data-testid="ModalWorkersForIzd-h3-type">
          {{
            state.type === StockOrderType.metall ? 'Металлообработки' : 'Сборки'
          }}
        </h3>
        <p
          class="description"
          data-testid="ModalWorkersForIzd-description-change-kol-vo"
        >
          * Чтобы изменить кол-во заказанных, введите число и нажмите Enter
        </p>
        <br />
        <p
          class="description"
          data-testid="ModalWorkersForIzd-description-min-kol-vo"
        >
          * Число заказанных не должно быть меньше сделанного по заказу
        </p>
        <table data-testid="ModalWorkersForIzd-table">
          <tbody class="fixed_table_85">
            <tr>
              <th data-testid="ModalWorkersForIzd-table-th-nomer">№</th>
              <th data-testid="ModalWorkersForIzd-table-th-nomer-zakaza">
                № Заказа
              </th>
              <th data-testid="ModalWorkersForIzd-table-th-data-zakaza">
                Дата Заказа
              </th>
              <th data-testid="ModalWorkersForIzd-table-th-kol-vo-sdelano">
                Кол-во сделанных по заказу
              </th>
              <th data-testid="ModalWorkersForIzd-table-th-kol-vo-v-zadании">
                Кол-во в задании
              </th>
              <th data-testid="ModalWorkersForIzd-table-th-perenesti-v-arxiv">
                Перенести в архив
              </th>
            </tr>
          </tbody>
          <tbody>
            <tr
              v-for="(work, inx) of state.komplect"
              :key="inx"
              class="td-row"
              data-testid="ModalWorkersForIzd-table-tr-work"
            >
              <th
                class="center"
                data-testid="ModalWorkersForIzd-table-tr-th-nomer"
              >
                {{ inx + 1 }}
              </th>
              <td
                class="center"
                data-testid="ModalWorkersForIzd-table-tr-td-nomer-zakaza"
              >
                {{ work?.stock_order?.number_order }}
              </td>
              <td
                class="center"
                data-testid="ModalWorkersForIzd-table-tr-td-data-zakaza"
              >
                {{
                  work?.stock_order?.date_order
                    ? dateToFormat(work?.stock_order?.date_order)
                    : '-'
                }}
              </td>
              <td
                class="center"
                data-testid="ModalWorkersForIzd-table-tr-td-kol-vo-sdelano"
              >
                {{ work.count_create }}
              </td>
              <td
                class="center"
                data-testid="ModalWorkersForIzd-table-tr-td-kol-vo-v-zadании"
              >
                <input
                  style="width: 40px"
                  :min="work.count_create"
                  v-model="work.count_shipments"
                  @keyup.enter="
                    e =>
                      changeKolShipments(
                        (e.target as HTMLInputElement).value,
                        inx
                      )
                  "
                  data-testid="ModalWorkersForIzd-table-tr-td-kol-vo-v-zadании-input"
                />
              </td>
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
                data-testid="ModalWorkersForIzd-table-tr-td-perenesti-v-arxiv"
              >
                <p
                  class="checkbox_block_del"
                  @click="delPos(work)"
                  data-testid="ModalWorkersForIzd-table-tr-td-perenesti-v-arxiv-p"
                ></p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка Склад => Сборки
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюс в колонке Редактировать" => "сборки"
 */
import { showMessage } from '@/utils/';
import { dateToFormat, StockOrderType } from '@sep-erp-server/zod-shared';
import { reactive, onMounted } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalWorkersForIzdProps } from '@/components/Sclad/interfaces/interfaces';

const stockOrderStore = useStockOrderStore();

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalWorkersForIzdProps>(), {});

const state = reactive({
  komplect: [],
  loader: false,
  shipments_kolvo: 0,
  create_kolvo: 0,
  type: '', // ass || metall
  work: null
});

const delPos = async pos => {
  if (!pos?.id) return false;
  state.loader = true;

  const res = await stockOrderStore.fetchStockOrderItemDelete(pos.id);

  state.loader = false;
  if (res) {
    state.komplect = state.komplect.filter(el => el.id !== pos.id);
    return showMessage('', 'Заказ склада перенесен в архив', 's');
  } else showMessage('', 'Произошла ошибка', 'e');
};

const changeKolShipments = async (val, inx) => {
  const newShipmentsCount = Number(val);
  if (isNaN(newShipmentsCount))
    return showMessage('', 'Должно быть числом', 'w');

  if (newShipmentsCount < state.komplect[inx]?.count_create) {
    state.komplect[inx].count_shipments = state.komplect[inx].count_create;
    return showMessage(
      '',
      'Число не может быть меньше уже сделанных по заказу',
      'w'
    );
  }

  state.loader = true;
  const _id = state.komplect[inx].id;

  state.komplect[inx].count_shipments = newShipmentsCount;

  const data = {
    count_shipments: newShipmentsCount,
    description: state.komplect[inx].description,
    id: _id
  };

  const res = await stockOrderStore.fetchUpdateStockOrderItem(data);

  res
    ? showMessage('', 'Успешно. Изменения приняты.', 's')
    : showMessage('', 'Произошла ошибка при изменении', 'e');

  state.loader = false;
};

onMounted(async () => {
  state.work = null;
  if (props.ass) {
    state.work = props.ass;
    state.type = props.ass.type_izd;
  } else {
    state.work = props.metall;
    state.type = 'metall';
  }

  if (!state.work || !props.izd?.id) return destroyModalF();

  state.komplect = await stockOrderStore.fetchStockOrderByObject({
    id_object: props.izd.id,
    type_object: state.type
  });

  for (const item of state.komplect) {
    state.shipments_kolvo += item.count_shipments;
    state.create_kolvo += item.count_create;
  }
});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block * {
  margin: 3px;
}
input[type='number'] {
  width: 100px;
}
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
.description {
  padding: 0px;
  margin: 0px;
  font-size: 14px;
}
</style>
