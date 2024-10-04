<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Запустить в производство</h3>
        <div class="block">
          <p class="tooltip">
            <span
              >Дата заказа:
              <span style="font-weight: bold">{{ state.date_order }}</span>
            </span>
            <span class="tooltiptext">{{ state.date_order }}</span>
          </p>
          <p class="tooltip">
            <span
              >№ Заказа:
              <span style="font-weight: bold">{{ state.number_order }}</span>
            </span>
          </p>
          <p>
            <span>Дата план. отгрузки: </span>
            <DatePicterCustom
              :key="state.date_shipments"
              @unmount="change_date_shipments"
              :dateStart="dateToFormat(state.date_shipments)"
            />
          </p>
        </div>
        <div>
          <h3>Примечание</h3>
          <textarea maxlength="250" v-model="state.description"></textarea>
        </div>
        <div>
          <h3>Комплектация</h3>
          <table>
            <thead>
              <tr>
                <th>Тип</th>
                <th>Обозначение</th>
                <th>Наименование</th>
                <th>Кол-во по заказам покупателя</th>
                <th>Рекомендация к заказу</th>
                <th>Свое кол-во</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(izd, idx) of state.komplect" :key="idx">
                <td class="center" v-if="props.parametrs.type == 'cbed'">СБ</td>
                <td class="center" v-if="props.parametrs.type == 'detal'">Д</td>
                <td class="center" v-if="props.parametrs.type == 'prod'">И</td>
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

import { dateToTimestampFormat, showMessage } from '@/utils/';
import DatePicterCustom from '@/UI/DatePicter';
import { reactive, onMounted } from 'vue';
import { dateToFormat } from '@/utils';
import { useModal } from '@/extensions/use-modal';
import { useDeficitStore } from '@/stores/deficit';
import { useWorkingStore } from '@/stores/working';
import { IModalStartProductionProps } from '@/components/Sclad/interfaces/interfaces';

const workingsStore = useWorkingStore();
const deficitStore = useDeficitStore();
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalStartProductionProps>(), {});

const state = reactive({
  date_order: new Date().toLocaleDateString('ru-RU'),
  number_order: '',
  description: '',
  date_shipments: new Date().toLocaleDateString('ru-RU'),

  komplect: [],
  loader: false,
  description_loader: ''
});

const change_date_shipments = date => {
  state.date_shipments = date;
};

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
    date_order: state.date_order,
    number_order: state.number_order,
    description: state.description,
    date_shipments: dateToTimestampFormat(state.date_shipments),
    type: props.parametrs.type
  };
  const data = {};
  const working = [];

  for (const komplect of state.komplect) {
    if (komplect.my_kolvo == 0) continue;
    data['my_kolvo'] = komplect.my_kolvo;
    data['shipments_kolvo'] = komplect.shipments_kolvo;

    if (props.parametrs.type == 'cbed' || props.parametrs.type == 'prod') {
      working.push({
        ...data,
        object_id: komplect.id
      });
    } else if (props.parametrs.type == 'detal') {
      working.push({
        ...data,
        object_id: komplect.id
      });
    }
  }

  if (!working.length)
    return showMessage('', 'Комплектация не определена', 'w');

  state.loader = true;
  const res = await workingsStore.fetchCreateWorking({
    workers_complect: working,
    workers_data
  });
  state.loader = false;
  endResult(res);
};

const endResult = async res => {
  if (!res) return showMessage('', 'Произошла ошибка...', 'e');
  showMessage('', `Заказ №${state.number_order} отправлен в производство`, 's');

  showMessage('', 'Запускаем процесс перерасчета дефицитов', 'i');

  state.loader = true;
  state.description_loader = 'Обновление дефицитов';
  const resultUpdateDeficits = await deficitStore.fetchUpdateAllDeficit();
  state.description_loader = '';
  state.loader = false;

  resultUpdateDeficits
    ? showMessage('', 'Дефициты обновлены', 's')
    : showMessage('', 'Произошла ошибка', 'e');

  destroyModalF('unmount', true);
};

onMounted(async () => {
  if (!props.parametrs) return destroyModalF();

  state.komplect = props.parametrs.izd;
  for (const item of state.komplect) {
    if (!item.my_kolvo || item.my_kolvo < 1) item.my_kolvo = item.min_remaining;
  }
  const count =
    (await workingsStore.fetchWorkingsCount()) || new Date().getTime();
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
