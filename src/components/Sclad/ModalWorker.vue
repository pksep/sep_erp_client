<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount_working', props.select_worker_id)"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Заказ</h3>
        <div class="block">
          <p class="tooltip">
            <span
              >Дата заказа:
              <span style="font-weight: bold">{{ state.date_order }}</span>
            </span>
          </p>
          <p class="tooltip">
            <span
              >№ Заказа:
              <span style="font-weight: bold">{{ state.number_order }}</span>
            </span>
          </p>
          <p>
            <span> Дата план отгрузки: </span>
            <span style="font-weight: bold">
              {{ state.date_shipments || '-' }}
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
              state.worker?.type == 'metall' ? 'Металлообработки' : 'Сборки'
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
                <td class="center">{{ state.number_order + '_' + item.id }}</td>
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
                  <p class="checkbox_block_del" @click="delPos(item)"></p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control wh_20p"
            v-if="props.type_open != 'read'"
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
            <button class="btn-status btn-black" @click="archeves">
              {{ state.worker?.ban ? 'Вернуть из Архива' : 'В Архив' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalEditTreatment
      v-if="state.treatment"
      :type_treatment="state.type_treatment"
      :treatment="state.treatment"
      :key="state.treatment_key"
      @unmount_treatment="unmount_treatment"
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
import { dateToFormat, showMessage } from '@/utils/';
import ModalEditTreatment from '@/components/Sclad/ModalEditTreatment';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useWorkingStore } from '@/stores/working';
import { IModalWorkerProps } from '@/components/Sclad/interfaces/interfaces';

const workingsStore = useWorkingStore();

const emit = defineEmits([
  'unmount_working',
  'unmountUpdateTreatment',
  'unmountDeleteTreatment'
]);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalWorkerProps>(), {});

const state = reactive({
  date_order: '',
  number_order: '',
  description: '',
  date_shipments: '',

  komplect: [],
  middeware_komplect: [],
  worker: null,

  type_treatment: null,
  treatment: null,
  treatment_key: random(1, 999),
  loader: false
});

const unmount_treatment = treatment => {
  emit('unmount_working', props.select_worker_id);
  if (treatment && state.treatment) {
    state.treatment.count_shipments =
      treatment.count_shipments || state.treatment.count_shipments;
  }

  state.treatment = null;
  state.type_treatment = null;
};

const delPos = async pos => {
  const res = await workingsStore.fetchWorkingItemDelete(pos.id);
  if (res) {
    state.komplect = state.komplect.filter(el => el.id !== pos.id);
    emit('unmountDeleteTreatment', pos.id);
    return showMessage('', 'Закакз склада перенесен в архив', 's');
  } else showMessage('', 'Произошла ошибка', 'e');
};

const editWorksType = work => {
  console.log(work, 'work');
  state.treatment = work;
  state.type_treatment = work.type;
  state.treatment_key = random(1, 999);
};

const init = () => {
  state.date_order = state.worker.date_order;
  state.number_order = state.worker.number_order;
  state.description = state.worker.description;
  state.date_shipments = dateToFormat(state.worker.date_shipments);

  state.komplect = state.worker.items;
};

const archeves = async () => {
  if (!state.worker.id) return false;

  state.loader = true;
  const res = await workingsStore.fetchBannedWorkers(state.worker.id);
  if (!res) showMessage('', 'Произошла ошибка...', 'e');
  if (!state.worker.ban) {
    workingsStore.deleteOneWorkign(state.worker.id);
  }
  state.loader = false;

  emit('unmount_working', state.worker.id);
};

const keySearch = str => {
  if (!str) state.komplect = state.middeware_komplect;
  if (state.middeware_komplect.length == 0)
    state.middeware_komplect = state.komplect;

  state.komplect = state.middeware_komplect.filter(work => {
    let izd = null;

    if (work.type == 'detal') {
      izd = work.detal;
    } else if (work.type == 'cbed') {
      izd = work.cbed;
    } else izd = work.product;

    if (!izd) return false;

    return (
      izd.designation.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
      izd.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
    );
  });
};

onMounted(async () => {
  if (!props.select_worker_id) return destroyModalF();

  state.loader = true;
  const res = await workingsStore.fetchOneWorking(props.select_worker_id);
  state.loader = false;

  if (!res) return destroyModalF();
  state.worker = res;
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
