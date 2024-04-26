<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>{{ title }}</h3>
        <div class="block">
          <table id="tablebodymodal">
            <tr class="fixed_table">
              <th>№</th>
              <th>Тип</th>
              <th>Артикул</th>
              <th>Наименование</th>
              <th>Заказано</th>
              <th>Дата план. Отгрузки</th>
              <th class="tooltip">
                Готовность к сборке
                <span class="tooltiptext"
                  >Надо сбрать/Сборано/Осталось собрать/Передано/Осталось
                  передать</span
                >
              </th>
            </tr>
            <tr v-for="(item, inx) of state.sortingAssembly" :key="item.id">
              <td class="center">{{ inx + 1 }}</td>
              <td class="center">
                {{ item.type_izd == 'cbed' ? 'СБ' : 'Изд.' }}
              </td>
              <td class="center">{{ item?.cbed?.articl }}</td>
              <td class="center">{{ item.cbed?.name }}</td>
              <td class="center">{{ item?.kolvo_shipments }}</td>
              <!-- Заказано -->
              <td class="center">{{ returnFirstDate(item) }}</td>
              <td class="center">
                <span>{{
                  item?.KOLVO_COLLECTED > 0
                    ? `Да «${item.KOLVO_SUBMITTED}»`
                    : 'Нет'
                }}</span
                ><br />
                <span>{{ kitsVariablesFull(item) }}</span>
              </td>
            </tr>
          </table>
        </div>

        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            style="position: fixed; bottom: 10px; width: 58%"
          >
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="printPage"
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import print from 'print-js';
// import MixKits from '@/mixins/kits';
import { useModal } from '../../mixins/composable/useModal';
import { useKits } from '../../mixins/composable/useKits';
import { onMounted, reactive } from 'vue';

const emits = defineEmits(['unmount']);
const props = defineProps({ typeSortKits: {}, assemblys: [] });

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const { kitsVariablesFull } = useKits();

const state = reactive({
  loader: false,
  sortingAssembly: [],
  title: ''
});

// Сортируем сборки наборы которых переданы на сборку
const sortKitsAssembly = () => {
  for (const item of props.assemblys) {
    if (item.KOLVO_SUBMITTED > 0) state.sortingAssembly.push(item);
  }
};

// Сортирует сборки наборы которых не переданы на сборку
const sprtKitsSclad = () => {
  for (const item of props.assemblys) {
    if (item.KOLVO_COLLECTED > 0 && item.KOLVO_SUBMITTED == 0)
      state.sortingAssembly.push(item);
  }
};

const returnFirstDate = ass => {
  const { shipments } = ass?.cbed;

  return shipments && shipments.length ? shipments[0].date_shipments : '-';
};

const printPage = () => {
  return print({
    printable: 'tablebodymodal',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: state.title,
    ignoreElements: [],
    font_size: '10pt'
  });
};

onMounted(() => {
  state.loader = true;

  state.sortingAssembly = [];

  if (props.typeSortKits === 'assembly') {
    state.title = 'Наборы на сборке';
    sortKitsAssembly();
  } else if (props.typeSortKits === 'sclad') {
    state.title = 'Наборы на складе';
    sprtKitsSclad();
  } else {
    return destroyModalF();
  }
  state.loader = false;
});
</script>

<style scoped>
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}
.out-btn-control {
  margin-top: 10px;
}
table {
  width: 100%;
}
table th {
  text-align: start;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  max-width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 60%;
}
.left-block-modal {
  width: 40%;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 60%;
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
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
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
    width: 40%;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
