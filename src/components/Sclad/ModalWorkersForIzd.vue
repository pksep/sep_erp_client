<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="block">
          <p>
            <span>Артикул: </span><strong>{{ props.izd?.articl }}</strong>
          </p>
          <p>
            <span>Наименование: </span><strong>{{ props.izd?.name }}</strong>
          </p>
          <p>
            <span>Всего заказано: </span
            ><strong>{{ state.shipments_kolvo }}</strong>
          </p>
          <p>
            <span>Всего Сделано: </span
            ><strong>{{ state.create_kolvo }}</strong>
          </p>
        </div>
        <h3 v-if="state.type">
          {{ state.type == 'metall' ? 'Металлообработки' : 'Сборки' }}
        </h3>
        <table>
          <tbody class="fixed_table_85">
            <tr>
              <th>№</th>
              <th>№ Заказа</th>
              <th>Дата Заказа</th>
              <th>Кол-во в задании</th>
              <th>Перенести в архив</th>
            </tr>
          </tbody>
          <tr v-for="(work, inx) of state.komplect" :key="inx" class="td-row">
            <th class="center">{{ inx + 1 }}</th>
            <td class="center">{{ work?.working?.number_order }}</td>
            <td class="center">{{ work?.working?.date_order }}</td>
            <td class="center">
              <input
                type="number"
                min="1"
                v-model="work.count_shipments"
                @change="e => changeKolShipments(e?.target?.value, inx)"
              />
            </td>
            <td
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p class="checkbox_block_del" @click="delPos(work)"></p>
            </td>
          </tr>
        </table>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
/**
 * [TemplateDiscovery]:
 * Сборка Склад => Сборки
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюс в колонке Редактировать" => "сборки"
 */

import { showMessage } from '@/js/';
import { reactive, onMounted } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useWorkingStore } from '@/stores/working';

const workingsStore = useWorkingStore();

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = defineProps({
  metall: [],
  ass: [],
  izd: null
});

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

  const res = await workingsStore.fetchWorkingItemDelete(pos.id);

  state.loader = false;
  if (res) {
    state.komplect = state.komplect.filter(el => el.id !== pos.id);
    return showMessage('', 'Заказ склада перенесен в архив', 's');
  } else showMessage('', 'Произошла ошибка', 'e');
};

const changeKolShipments = async (val, inx) => {
  state.loader = true;

  setTimeout(async () => {
    const _id = state.komplect[inx].id;

    if (val < state.komplect[inx]?.count_create)
      return showMessage('', 'Число не может быть меньше уже созданных', 'e');

    state.komplect[inx].shipments_kolvo = val;

    const data = {
      count_shipments: Number(val),
      description: state.komplect[inx].description,
      id: _id
    };

    const res = await workingsStore.fetchUpdateWorkerItem(data);

    res
      ? showMessage('', 'Успешно', 's')
      : showMessage('', 'Произошла ошибка при изменении', 'e');

    state.loader = false;
  }, 2000);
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

  state.komplect = await workingsStore.fetchWorkingByObject({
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
</style>
