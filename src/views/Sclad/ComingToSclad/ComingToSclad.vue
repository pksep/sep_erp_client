<template>
  <div>
    <h3
      data-testid="ComingToSclad-Title-Приход на склад от поставщика и производства"
    >
      Приход на склад от поставщика и производства
    </h3>
    <div>
      <div class="block header_block">
        <DatePicterRange
          data-testid="ComingToSclad-DatePicterRange-DateRangePicker"
          :fromTodayTime="true"
          @unmount="changeDatePicterRange"
          v-if="!state.loader"
        />
      </div>
    </div>
    <div style="width: fit-content">
      <div class="table-scroll" @scroll="callPagination">
        <table>
          <tbody class="fixed_table">
            <tr>
              <th data-testid="ComingToSclad-TableHeader-Номер">№</th>
              <th data-testid="ComingToSclad-TableHeader-НомерНакладной">
                № Накладной
              </th>
              <th data-testid="ComingToSclad-TableHeader-ДатаПрихода">
                Дата прихода
              </th>
              <th data-testid="ComingToSclad-TableHeader-НомерЗаказа">
                № Заказа
              </th>
              <th data-testid="ComingToSclad-TableHeader-Поставщик">
                Поставщик
              </th>
              <th data-testid="ComingToSclad-TableHeader-Основание">
                Основание
              </th>
              <th data-testid="ComingToSclad-TableHeader-Сумма">Сумма, руб.</th>
              <th data-testid="ComingToSclad-TableHeader-Примечание">
                Примечание
              </th>
              <th data-testid="ComingToSclad-TableHeader-Подробнее">
                Подробнее
              </th>
            </tr>
            <tr>
              <td colspan="1" data-testid="ComingToSclad-TableHeader-Поиск">
                Поиск:
              </td>
              <td colspan="8">
                <Search
                  data-testid="ComingToSclad-Search-SearchInput"
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </tbody>
          <tbody>
            <tr
              :class="{ 'td-row': true }"
              v-for="(waybill, inx) of state.getAllWaybills"
              @dblclick="
                e =>
                  selectOrder(waybill, (e.target as HTMLElement).parentElement)
              "
              :key="waybill"
              data-testid="ComingToSclad-TableRow-Накладная"
            >
              <td class="center" data-testid="ComingToSclad-TableCell-Номер">
                {{ inx + 1 }}
              </td>
              <td data-testid="ComingToSclad-TableCell-НомерНакладной">
                {{ waybill.name }}
              </td>
              <td data-testid="ComingToSclad-TableCell-ДатаПрихода">
                {{
                  new Date(waybill.createdAt)
                    .toLocaleString('ru-RU')
                    .split(',')[0]
                }}
              </td>
              <td data-testid="ComingToSclad-TableCell-НомерЗаказа">
                {{ waybill.name }}
              </td>
              <td
                v-if="
                  waybill.type_сoming != 'Металлообработка' &&
                  waybill.type_сoming != 'Сборка'
                "
                data-testid="ComingToSclad-TableCell-Поставщик"
              >
                {{ waybill.provider?.name || 'Склад' }}
              </td>
              <td v-else data-testid="ComingToSclad-TableCell-Основание">
                {{
                  waybill.type_сoming == 'Металлообработка'
                    ? 'Металлообработка'
                    : 'Сборка'
                }}
              </td>
              <td
                @click="openCheck(waybill.documents)"
                class="select_span_href"
                data-testid="ComingToSclad-TableCell-Документы"
              >
                {{ waybill.documents.length ? waybill.documents[0].name : '' }}
              </td>

              <!-- Основание -->
              <td class="center" data-testid="ComingToSclad-TableCell-Сумма">
                {{ getAllSum(waybill.product) }}
              </td>
              <td
                @click="OpenDescription(waybill.description)"
                class="center"
                data-testid="ComingToSclad-TableCell-Примечание"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td
                class="center tooltip"
                @mousemove="
                  event => {
                    getDetals(event, waybill);
                  }
                "
                data-testid="ComingToSclad-TableCell-Подробнее"
              >
                <div
                  class="tooltiptext"
                  :style="{
                    left: `${state.left}px`,
                    top: `${state.top}px`
                  }"
                >
                  <table>
                    <thead>
                      <tr>
                        <th
                          data-testid="ComingToSclad-TooltipHeader-Обозначение"
                        >
                          Обозначение
                        </th>
                        <th
                          data-testid="ComingToSclad-TooltipHeader-Наименование"
                        >
                          Наименование
                        </th>
                        <th data-testid="ComingToSclad-TooltipHeader-ЕИ">ЕИ</th>
                        <th data-testid="ComingToSclad-TooltipHeader-Кол-во">
                          Кол-во
                        </th>
                        <th
                          data-testid="ComingToSclad-TooltipHeader-Примечание"
                        >
                          Примечание
                        </th>
                        <th data-testid="ComingToSclad-TooltipHeader-Сумма">
                          Сумма
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="prod of state.detals_order"
                        :key="prod"
                        class="td-row"
                        data-testid="ComingToSclad-TooltipRow-Детали"
                      >
                        <td data-testid="ComingToSclad-TooltipCell-Обозначение">
                          {{ prod.designation || prod.art }}
                        </td>
                        <td
                          data-testid="ComingToSclad-TooltipCell-Наименование"
                        >
                          {{ prod.name }}
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-ЕИ">
                          <span :value="1" v-if="prod.units_type == 1">шт</span>
                          <span :value="2" v-if="prod.units_type == 2">л</span>
                          <span :value="3" v-if="prod.units_type == 3">кг</span>
                          <span :value="4" v-if="prod.units_type == 4">м</span>
                          <span :value="5" v-if="prod.units_type == 5"
                            >м.куб</span
                          >
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Кол-во">
                          {{ prod.kol }}
                        </td>

                        <td data-testid="ComingToSclad-TooltipCell-Примечание">
                          {{ prod.description }}
                        </td>
                        <td data-testid="ComingToSclad-TooltipCell-Сумма">
                          {{ prod.sum }}
                        </td>
                      </tr>
                      <tr
                        colspan="6"
                        data-testid="ComingToSclad-TooltipRow-ОбщаяСумма"
                      >
                        <td colspan="6">
                          Общая сумма:
                          {{
                            state.detals_order[0]?.kol
                              ? Number(state.detals_order[0].kol) *
                                Number(state.detals_order[0].sum)
                              : 0
                          }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small" data-testid="ComingToSclad-Button-Печать">
          Печать
        </button>
        <button
          class="btn-small btn-add"
          v-if="state.hasAcess"
          @click="startComing"
          data-testid="ComingToSclad-Button-СоздатьПриход"
        >
          Создать Приход
        </button>
      </div>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      data-testid="ComingToSclad-Modal-ОткрытьФайл"
    />
    <ModalDescription
      :key="state.key_description"
      v-if="state.description"
      @unmount="unmount_description"
      :parametrs="state.description"
      data-testid="ComingToSclad-Modal-Описание"
    />
    <ModalComing
      :key="state.key_coming"
      v-if="state.show_coming"
      :parametrs="state.parametrs"
      @unmount="unmount_waybill"
      data-testid="ComingToSclad-Modal-Приход"
    />
    <ModalUpComing
      :key="state.key_up_coming"
      v-if="state.key_up_coming"
      :order="state.order"
      @unmount="unmount_waybill"
      data-testid="ComingToSclad-Modal-ОбновитьПриход"
    />

    <Loader v-if="state.loader" data-testid="ComingToSclad-Loader-Загрузка" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalDescription from '@/UI/ModalDescription';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { handleScroll } from '@/utils/pagination';
import { reactive, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProvidersStore } from '@/stores/providers';

const providerStore = useProvidersStore();
const authStore = useAuthStore();

const state = reactive({
  searchStr: '',
  currentPage: 1,
  range: null,
  isScrolling: false,

  top: 0,
  left: 0,

  detals_order: [],
  span: null,
  order: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  description: '',
  key_description: random(1, 999),

  key_coming: random(1, 999),
  show_coming: false,

  loader: false,
  parametrs: 0,
  key_up_coming: null,
  getAllWaybills: computed(() => providerStore.getAllWaybills),
  getAllWaybillsCount: computed(() => providerStore.getAllWaybillsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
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
    providerStore.removeWaybillById(res.id);
  state.loader = false;
};

const unmount_description = () => {
  state.description = '';
};

const keySearch = str => {
  state.loader = true;
  providerStore.clearWaybill();
  state.searchStr = str;
  state.currentPage = 1;
  getWaybills();
  state.loader = false;
};

const getDetals = (event, order) => {
  if (!order.product) return false;

  try {
    const prod = order.product;
    state.detals_order = prod;

    state.top = event.currentTarget.getBoundingClientRect().top + 40;
    state.left = event.currentTarget.getBoundingClientRect().left;
  } catch (e) {
    console.error(e);
  }
};

const getAllSum = product => {
  if (!product) return 0;

  try {
    let count = 0;
    const pars = product;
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

const changeDatePicterRange = range => {
  if (
    range.end.toString() !== state.range?.end.toString() ||
    range.start.toString() !== state.range?.start.toString()
  ) {
    state.loader = true;
    providerStore.clearWaybill();
    state.range = range;
    state.searchStr = '';
    state.currentPage = 1;
    getWaybills();
    state.loader = false;
  }
};

const getWaybills = async () => {
  await providerStore.fetchWaybill({
    searchString: state.searchStr,
    currentPage: state.currentPage,
    start: state.range.end,
    end: state.range.start
  });
};

const paginationFetch = async () => {
  state.currentPage++;
  const res = await getWaybills();
  return res;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getAllWaybillsCount,
    allFilesLength: state.getAllWaybills.length,
    state: state,
    scrollElement: '.table-scroll',
    el: document
  });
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

onMounted(() => {
  providerStore.clearWaybill();
});
</script>

<style scoped>
.table-scroll {
  max-height: 660px;
  overflow-y: scroll;
}

.tooltip {
  position: relative;
}

.tooltip .tooltiptext {
  visibility: hidden;
  background-color: #464646;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  position: fixed;
  z-index: 999;
  border-left: 3px solid rgba(61, 150, 34, 0.788);
}

.tooltip:hover .tooltiptext {
  visibility: visible;
}

.archived {
  background-color: rgba(130, 35, 35, 0.618);
}
</style>
