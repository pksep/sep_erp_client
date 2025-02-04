<template>
  <div
    class="right-menu-modal"
    data-testid="ModalStartProduction-ModalContainer"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalStartProduction-ModalCloseLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalStartProduction-ModalContent"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalStartProduction-Title">
          Запустить в производство
        </h3>
        <div class="block" data-testid="ModalStartProduction-OrderInfoBlock">
          <p class="tooltip" data-testid="ModalStartProduction-OrderDate">
            <span
              >Дата заказа:
              <span
                style="font-weight: bold"
                data-testid="ModalStartProduction-OrderDateValue"
                >{{ state.date_order }}</span
              >
            </span>
            <span
              class="tooltiptext"
              data-testid="ModalStartProduction-OrderDateTooltip"
              >{{ state.date_order }}</span
            >
          </p>
          <p class="tooltip" data-testid="ModalStartProduction-OrderNumber">
            <span
              >№ Заказа:
              <span
                style="font-weight: bold"
                data-testid="ModalStartProduction-OrderNumberValue"
                >{{ state.number_order }}</span
              >
            </span>
          </p>
        </div>
        <div data-testid="ModalStartProduction-NoteSection">
          <h3 data-testid="ModalStartProduction-NoteTitle">Примечание</h3>
          <textarea
            maxlength="250"
            v-model="state.description"
            data-testid="ModalStartProduction-NoteTextarea"
          ></textarea>
        </div>
        <div data-testid="ModalStartProduction-ComplectationSection">
          <h3 data-testid="ModalStartProduction-ComplectationTitle">
            Комплектация
          </h3>
          <table data-testid="ModalStartProduction-ComplectationTable">
            <thead data-testid="ModalStartProduction-ComplectationTableHeader">
              <tr
                data-testid="ModalStartProduction-ComplectationTableHeaderRow"
              >
                <th
                  data-testid="ModalStartProduction-ComplectationTableHeaderType"
                >
                  Тип
                </th>
                <th
                  data-testid="ModalStartProduction-ComplectationTableHeaderDesignation"
                >
                  Обозначение
                </th>
                <th
                  data-testid="ModalStartProduction-ComplectationTableHeaderName"
                >
                  Наименование
                </th>
                <th
                  data-testid="ModalStartProduction-ComplectationTableHeaderOrderQuantity"
                >
                  Кол-во по заказам покупателя
                </th>
                <th
                  data-testid="ModalStartProduction-ComplectationTableHeaderRecommendation"
                >
                  Рекомендация к заказу
                </th>
                <th
                  data-testid="ModalStartProduction-ComplectationTableHeaderMyQuantity"
                >
                  Свое кол-во
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalStartProduction-ComplectationTableBody">
              <tr
                v-for="(izd, idx) of state.komplect"
                :key="idx"
                data-testid="ModalStartProduction-ComplectationTableRow"
              >
                <td
                  class="center"
                  v-if="props.parametrs.type === IzdType.cbed"
                  data-testid="ModalStartProduction-ComplectationTableTypeCBED"
                >
                  СБ
                </td>
                <td
                  class="center"
                  v-if="props.parametrs.type === IzdType.detal"
                  data-testid="ModalStartProduction-ComplectationTableTypeDetal"
                >
                  Д
                </td>
                <td
                  class="center"
                  v-if="props.parametrs.type === IzdType.product"
                >
                  И
                </td>
                <td>{{ izd.designation }}</td>
                <td>{{ izd.name }}</td>
                <td class="center">{{ izd.shipments_kolvo }}</td>
                <td class="center">
                  {{ izd.min_remaining * 3 + izd.shipments_kolvo }}
                </td>
                <td class="center input__td">
                  <input
                    type="number"
                    v-model="izd.my_kolvo"
                    @change="
                      e =>
                        changeKolvo(idx, (e.target as HTMLInputElement).value)
                    "
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control wh_30p">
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
            <button
              class="btn-status btn-black"
              @click="start"
              :disabled="state.loader"
            >
              В производство
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader
      v-if="state.loader"
      :key="state.description_loader"
      :description="state.description_loader"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц => Запустить в производство
 * [DiscoveryConditions]:
 * Кликнул на "чекбокс выбрать сборку" => "Запустить в производство" => Запустить в производство
 */

import { reactive, onMounted } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalStartProductionProps } from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils';
import { dateToTimestampFormat, IzdType } from '@sep-erp-server/zod-shared';

const stockOrderStore = useStockOrderStore();
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalStartProductionProps>(), {});

const state = reactive({
  date_order: new Date().toLocaleDateString('ru-RU'),
  number_order: '',
  description: '',

  komplect: [],
  loader: false,
  description_loader: ''
});

const changeKolvo = (idx, value) => {
  if (Number(value) > 0)
    return showMessage(
      '',
      '',
      'Указанное количество неверно, для запуска в производство',
      'w'
    );
  state.komplect[idx].my_kolvo = value;
};

const start = async () => {
  if (!props.parametrs || !props.parametrs.izd)
    return showMessage('', 'Сначала выберите изделие', 'w');

  const workers_data = {
    date_order: dateToTimestampFormat(state.date_order),
    number_order: state.number_order,
    description: state.description,
    type: props.parametrs.type
  };
  const data = {};
  const working = [];

  for (const komplect of state.komplect) {
    if (komplect.my_kolvo === 0) continue;
    data['my_kolvo'] = komplect.my_kolvo;
    data['shipments_kolvo'] = komplect.shipments_kolvo;

    working.push({
      ...data,
      object_id: komplect.id
    });
  }

  if (!working.length)
    return showMessage('', 'Комплектация не определена', 'w');

  state.loader = true;
  const res = await stockOrderStore.fetchCreateStockOrder({
    workers_complect: working,
    workers_data
  });
  state.loader = false;
  endResult(res);
};

const endResult = async res => {
  if (!res) return showMessage('', 'Произошла ошибка...', 'e');
  showMessage('', `Заказ №${state.number_order} отправлен в производство`, 's');

  destroyModalF('unmount', true);
};

onMounted(async () => {
  if (!props.parametrs) return destroyModalF();

  state.komplect = props.parametrs.izd;
  for (const item of state.komplect) {
    if (!item.my_kolvo || item.my_kolvo < 1) {
      item.my_kolvo = item.min_remaining * 3;
    }
  }
  const count =
    (await stockOrderStore.fetchStockOrdersCount()) || new Date().getTime();
  state.number_order =
    state.date_order.slice(state.date_order.length - 2) +
    '-' +
    (count.count + 1);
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
.input__td > input {
  width: 45px;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 40%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60%;
  }
}
@keyframes width-replace {
  from {
    width: 40%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 60%;
  }
  to {
    width: 0vw;
  }
}
</style>
