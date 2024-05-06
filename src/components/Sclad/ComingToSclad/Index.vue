<template>
  <div>
    <h3>Приход на склад от поставщика и производства</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange
          @unmount="changeDatePicterRange"
          v-if="!state.loader"
        />
      </div>
    </div>
    <div style="width: fit-content">
      <div class="table-scroll">
        <table>
          <tbody class="fixed_table">
            <tr>
              <th>№</th>
              <th>№ Накладной</th>
              <th>Дата прихода</th>
              <th>№ Заказа</th>
              <th>Поставщик</th>
              <th>Основание</th>
              <th>Сумма, руб.</th>
              <th>Примечание</th>
              <th>Подробнее</th>
            </tr>
            <tr>
              <td colspan="1">Поиск:</td>
              <td colspan="8">
                <Search
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </tbody>
          <tr
            class="td-row"
            v-for="(waybill, inx) of state.getAllWaybills"
            @dblclick="e => selectOrder(waybill, e.target.parentElement)"
            :key="waybill"
          >
            <td class="center">{{ inx + 1 }}</td>
            <td>{{ waybill.name }}</td>
            <td>
              {{
                new Date(waybill.createdAt)
                  .toLocaleString('ru-RU')
                  .split(',')[0]
              }}
            </td>
            <td>{{ waybill.name }}</td>
            <td
              v-if="
                waybill.type_сoming != 'Металлообработка' &&
                waybill.type_сoming != 'Сборка'
              "
            >
              {{ waybill.provider?.name || 'Склад' }}
            </td>
            <td v-else>
              {{
                waybill.type_сoming == 'Металлообработка'
                  ? 'Металлообработка'
                  : 'Сборка'
              }}
            </td>
            <td @click="openCheck(waybill.documents)" class="select_span_href">
              {{ waybill.documents.length ? waybill.documents[0].name : '' }}
            </td>
            <td class="center">{{ getAllSum(waybill.product) }}</td>
            <td @click="OpenDescription(waybill.description)" class="center">
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
              />
            </td>
            <td class="center tooltip" @mousemove="getDetals(waybill)">
              <div class="tooltiptext">
                <table>
                  <tr>
                    <th>Артикул</th>
                    <th>Наименование</th>
                    <th>ЕИ</th>
                    <th>Кол-во</th>
                    <th>Сумма, руб (за шт.)</th>
                    <th>Примечание</th>
                  </tr>
                  <tr
                    v-for="prod of state.detals_order"
                    :key="prod"
                    class="td-row"
                  >
                    <td>{{ prod.art }}</td>
                    <td>{{ prod.name }}</td>
                    <td>
                      <span :value="1" v-if="prod.units_type == 1">шт</span>
                      <span :value="2" v-if="prod.units_type == 2">л</span>
                      <span :value="3" v-if="prod.units_type == 3">кг</span>
                      <span :value="4" v-if="prod.units_type == 4">м</span>
                      <span :value="5" v-if="prod.units_type == 5">м.куб</span>
                    </td>
                    <td>{{ prod.kol }}</td>
                    <td class="tooltip">
                      {{ prod.sum }}
                      <span class="tooltiptext"
                        >Общая сумма:
                        {{ Number(prod.kol) * Number(prod.sum) }}</span
                      >
                    </td>
                    <td>{{ prod.description }}</td>
                  </tr>
                </table>
              </div>
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
              />
            </td>
          </tr>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small">Печать</button>
        <button
          class="btn-small btn-add"
          v-if="state.hasAcess"
          @click="startComing"
        >
          Создать Приход
        </button>
      </div>
    </div>
    <OpensFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <DescriptionModal
      :key="state.key_description"
      v-if="state.description"
      @unmount="unmount_description"
      :parametrs="state.description"
    />
    <ComingModal
      :key="state.key_coming"
      v-if="state.show_coming"
      :parametrs="state.parametrs"
      @unmount="unmount_waybill"
    />
    <UpdateComingModal
      :key="state.key_up_coming"
      v-if="state.key_up_coming"
      :order="state.order"
      @unmount="unmount_waybill"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import ComingModal from './ComingModal';
import { eSelectSpan } from '@/js/methods';
import UpdateComingModal from './UpComingModal';
import DatePicterRange from '@/UI/DatePicterRange';
import DescriptionModal from '@/UI/DescriptionModal';
import OpensFile from '@/components/FileBase/OpenFile';
import { handleScroll } from '@/js/pagination';

import {
  onMounted,
  reactive,
  ref,
  computed,
  onBeforeUnmount,
  nextTick
} from 'vue';
import { useStore } from 'vuex';

const store = useStore();
const scrollRef = ref(null);

const state = reactive({
  showAddOrder: false,
  AddOrderKey: random(1, 999),

  searchStr: '',
  currentPage: 1,
  range: null,
  isScrolling: false,

  detals_order: [],
  span: null,
  order: null,
  order_parametr: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  description: '',
  key_description: random(1, 999),

  key_coming: random(1, 999),
  show_coming: false,

  loader: false,
  parametrs: 0,
  key_up_coming: null,
  getAllWaybills: computed(() => store.getters.getAllWaybills),
  getAllWaybillsCount: computed(() => store.getters.getAllWaybillsCount),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

const unmount_waybill = async res => {
  state.loader = true;
  if (res && res?.action_type && res.action_type == 'del')
    store.commit('removeWaybillById', res.id);
  state.loader = false;
};

const unmount_description = () => {
  state.description = '';
};

const keySearch = str => {
  state.loader = true;
  store.commit('clearWaybill');
  state.searchStr = str;
  state.currentPage = 1;
  state.getWaybills();
  state.loader = false;
};

const addOrder = () => {
  state.showAddOrder = true;
  state.AddOrderKey = random(1, 999);
};

const getDetals = order => {
  if (!order.product) return false;
  try {
    const prod = JSON.parse(order.product);
    state.detals_order = prod;
  } catch (e) {
    console.error(e);
  }
};

const getAllSum = product => {
  if (!product) return 0;

  try {
    let count = 0;
    const pars = JSON.parse(product);
    for (const prod of pars) {
      count = count + Number(prod.kol) * Number(prod.sum);
    }
    return count;
  } catch (e) {
    console.error(e);
  }
};

const selectOrder = (order, span) => {
  state.order = order;
  state.key_up_coming = random(1, 999);
  state.span = eSelectSpan(state.span, span);
};

const editOrder = () => {
  if (!state.order) return 0;
  state.showAddOrder = true;
  state.AddOrderKey = random(1, 999);
  state.order_parametr = state.order;
};

const changeDatePicterRange = range => {
  if (
    range.end.toString() !== state.range?.end.toString() ||
    range.start.toString() !== state.range?.start.toString()
  ) {
    state.loader = true;
    store.commit('clearWaybill');
    state.range = range;
    state.searchStr = '';
    state.currentPage = 1;
    state.getWaybills();
    state.loader = false;
  }
};

const getWaybills = async () => {
  await store.dispatch('fetchWaybill', {
    searchString: state.searchStr,
    currentPage: state.currentPage,
    start: state.range.end,
    end: state.range.start
  });
};

const paginationFetch = async () => {
  state.currentPage++;
  const res = await state.getWaybills();
  return res;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  handleScroll(
    event,
    state.paginationFetch,
    state.getAllWaybillsCount,
    state.getAllWaybills.length,
    state.changeScroll,
    state.isScrolling,
    '.table-scroll',
    document
  );
};

const openCheck = documents => {
  if (!documents || documents.length == 0) return 0;
  state.itemFiles = documents[0];
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const OpenDescription = val => {
  state.description = val;
  state.key_description = random(1, 999);
};

const startComing = () => {
  state.parametrs = state.getAllWaybills.length;
  state.key_coming = random(1, 999);
  state.show_coming = true;
};

onMounted(async () => {
  scrollRef.value = document.querySelector('.scroll-table');

  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onBeforeUnmount(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
.table-scroll {
  max-height: 660px;
  overflow: auto;
}
</style>
