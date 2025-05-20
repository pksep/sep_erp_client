<template>
  <BasePage class="order-to-way">
    <template #title>
      {{ $t('sclad.transit') }}
    </template>

    <template #default>
      <div class="order-to-way__content">
        <OrderFilter />

        <OrderToWayTable
          class="order-to-way__table"
          :materials="state.getStockOrders"
        />
      </div>
    </template>
  </BasePage>
  <div class="main" data-testid="OrderToWay-Main-Container">
    <h3 data-testid="OrderToWay-Heading-Title">Заказано / в пути</h3>
    <div
      v-if="state.getAllMaterials.length || state.getStockOrders.length"
      data-testid="OrderToWay-Div-ContentContainer"
    >
      <!-- Не реализовано -->
      <div
        class="scroll-table table_material"
        v-if="false"
        data-testid="OrderToWay-ScrollTable-MaterialTable"
      >
        <TableObjects data-testid="OrderToWay-TableObjects-TableObjects" />

        <table data-testid="OrderToWay-Table-MaterialTable">
          <thead>
            <tr data-testid="OrderToWay-Tr-TableHeader">
              <th data-testid="OrderToWay-Th-Number">№</th>
              <th data-testid="OrderToWay-Th-Name">Наименование</th>
              <th data-testid="OrderToWay-Th-Unit">ЕИ</th>
              <th
                style="width: 10px"
                data-testid="OrderToWay-Th-PlannedArrival"
              >
                Планируемый приход
              </th>
              <th data-testid="OrderToWay-Th-ActualArrivalDate">
                Дата прихода
              </th>
              <th
                style="width: 120px"
                data-testid="OrderToWay-Th-PlannedBalance"
              >
                План. остаток после план прихода и план. расхода
              </th>
              <th data-testid="OrderToWay-Th-Supplier">Поставщик</th>
              <th data-testid="OrderToWay-Th-InvoiceNumber">№ счета</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(subtypeMaterial, inx) of state.getAllMaterials"
              :key="subtypeMaterial.id"
              :data-testid="`OrderToWay-Tr-MaterialRow${subtypeMaterial.id}`"
            >
              <td class="center" data-testid="OrderToWay-Td-Number">
                {{ (state.inxMet = inx + 1) }}
              </td>
              <td
                @click="e => setMaterial(subtypeMaterial, e.target)"
                class="td-row"
                data-testid="OrderToWay-Td-MaterialName"
              >
                {{ subtypeMaterial.name }}
              </td>
              <td
                class="center"
                v-html="getComing(subtypeMaterial, 'ez')"
                data-testid="OrderToWay-Td-Unit"
              ></td>
              <td
                class="center"
                data-testid="OrderToWay-Td-PlannedArrivalQuantity"
              >
                {{ getComing(subtypeMaterial, 'kol') }}
              </td>
              <td class="center" data-testid="OrderToWay-Td-ActualArrivalDate">
                {{
                  subtypeMaterial.dev ? subtypeMaterial.dev.date_shipments : ''
                }}
              </td>
              <td class="center" data-testid="OrderToWay-Td-PlannedBalance">
                {{ materialOstat(subtypeMaterial) }}
              </td>
              <td data-testid="OrderToWay-Td-Supplier">
                {{
                  subtypeMaterial && subtypeMaterial.dev
                    ? subtypeMaterial?.dev?.provider?.name
                    : ''
                }}
              </td>
              <td
                @click="
                  subtypeMaterial.dev
                    ? openCheck(subtypeMaterial.dev.documents)
                    : false
                "
                class="select_span_href"
                data-testid="OrderToWay-Td-InvoiceNumber"
              >
                {{
                  subtypeMaterial.dev ? subtypeMaterial.dev.number_check : ''
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        class="scroll-table"
        v-if="state.getStockOrders.length"
        @scroll="callPagination"
        data-testid="OrderToWay-ScrollTable-StockOrderTable"
      >
        <table id="tablebody" data-testid="OrderToWay-Table-StockOrderTable">
          <thead>
            <tr class="fixed_table" data-testid="OrderToWay-Tr-TableHeader">
              <th data-testid="OrderToWay-Th-Number">№</th>
              <th data-testid="OrderToWay-Th-OrderNumber">№ Заказа</th>
              <th data-testid="OrderToWay-Th-CreationDate">Дата создания</th>
              <th data-testid="OrderToWay-Th-OrderType">Тип Заказа</th>
              <th data-testid="OrderToWay-Th-SupplierName">
                Наименование поставщика
              </th>
              <th data-testid="OrderToWay-Th-InvoiceNumberAndDate">
                № счета и Дата
              </th>
              <th data-testid="OrderToWay-Th-Amount">Сумма, руб.</th>
              <th data-testid="OrderToWay-Th-Status">Статус</th>
              <th id="th9" data-testid="OrderToWay-Th-Details">Подробнее</th>
            </tr>
          </thead>
          <tbody
            v-for="(works, inx) of state.getStockOrders"
            :key="works.id"
            :data-testid="`OrderToWay-Tbody${works.id}`"
          >
            <tr class="td-row" data-testid="OrderToWay-Tr-StockOrderRow">
              <td class="center" data-testid="OrderToWay-Td-Number">
                {{ (state.inxWork = inx + 1 + state.inxMet) }}
              </td>
              <td class="center" data-testid="OrderToWay-Td-OrderNumber">
                {{ works.number_order }}
              </td>
              <!-- Номер заказа -->
              <td class="center" data-testid="OrderToWay-Td-CreationDate">
                {{ dateToFormat(works.date_order) }}
              </td>
              <!-- Дата заказа -->
              <td class="center bold" data-testid="OrderToWay-Td-OrderType">
                {{ works.type == 'metall' ? 'M' : 'С' }}
              </td>
              <!-- Тип Заказа -->
              <td class="center" data-testid="OrderToWay-Td-SupplierName">
                склад
              </td>
              <!-- Поставщик -->
              <td
                class="center"
                data-testid="OrderToWay-Td-InvoiceNumberAndDate"
              >
                {{ dateToFormat(works.date_order) }}
              </td>
              <!-- Номер счета и дата -->
              <td class="center" data-testid="OrderToWay-Td-Amount">-</td>
              <!-- Сумма -->
              <td data-testid="OrderToWay-Td-Status">В работе</td>
              <!-- Статус -->
              <td
                id="th9"
                class="center tooltip"
                data-testid="OrderToWay-Td-Details"
              >
                <!-- Подробнее -->
                <div
                  class="tooltiptext"
                  data-testid="OrderToWay-Table-TooltipText"
                >
                  <table data-testid="OrderToWay-Table">
                    <tbody data-testid="OrderToWay-TableRow-Tbody">
                      <tr data-testid="OrderToWay-TableRow">
                        <th data-testid="OrderToWay-Th-Designation">
                          Обозначение
                        </th>
                        <th data-testid="OrderToWay-Th-Name">Наименование</th>
                        <th data-testid="OrderToWay-Th-Quantity">Кол-во</th>
                        <th data-testid="OrderToWay-Th-Description">
                          Примечание
                        </th>
                      </tr>
                    </tbody>

                    <tbody
                      v-for="obj of works.items"
                      :key="obj.id"
                      :data-testid="`OrderToWay-WorkItems-TableRow${obj.id}`"
                    >
                      <tr data-testid="OrderToWay-TableRow">
                        <td data-testid="OrderToWay-Td-Designation">
                          {{ returnTypeObj(obj).designation }}
                        </td>
                        <td data-testid="OrderToWay-Td-Name">
                          {{ returnTypeObj(obj)?.name }}
                        </td>
                        <td data-testid="OrderToWay-Td-Quantity">
                          {{ returnTypeObj(obj)?.shipments_kolvo }}
                        </td>
                        <td data-testid="OrderToWay-Td-Description">
                          {{ returnTypeObj(obj)?.description }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  data-testid="OrderToWay-Img-ShowDetails"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control" data-testid="OrderToWay-Div-ButtonControl">
        <button
          class="btn-small"
          @click="printPage"
          data-testid="OrderToWay-Button-PrintReport"
        >
          Печать отчета
        </button>
      </div>
    </div>
    <div v-else class="center" data-testid="OrderToWay-Div-NoResults">
      Ничего не найдено...
    </div>
    <Loader
      v-if="state.loader"
      data-testid="OrderToWay-Loader-LoadingIndicator"
    />

    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`OrderToWay-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan, dateToFormat } from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable.vue';
import { reactive, onMounted, computed } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import print from 'print-js';
import { usePrintTable } from '@/extensions/use-print-table';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';

const stockOrderStore = useStockOrderStore();
const materialStore = useMaterialStore();

const state = reactive({
  currentPage: 0,
  isScrolling: false,

  span: null,

  material: null,
  span_material: null,

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  inxMet: 0,
  inxWork: 0,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount)
});

const { hide_ths_print } = usePrintTable(['th9']);

const setMaterial = (material, span) => {
  if (
    state.material &&
    state.material.id == material.id &&
    state.span_material
  ) {
    state.material = null;
    return (state.span_material = null);
  }

  state.span_material = eSelectSpan(state.span_material, span);
  state.material = material;
};

const getComing = (mat, type) => {
  if (!mat.dev) return 0;
  try {
    const pars_str = JSON.parse(mat.dev.product);
    for (const prod of pars_str) {
      if (prod.id == mat.id) {
        if (type == 'kol') return prod.kol;
        if (type == 'ez') return prod.ez;
      }
    }
  } catch (e) {
    console.error(e);
  }
};

const returnTypeObj = item => {
  return item?.detal || item?.cbed || item?.product;
};

const materialOstat = material => {
  const res = material.shipments_kolvo - getComing(material, 'kol');
  return res < 0 ? -res : res;
};

const openCheck = documents => {
  if (!documents || documents.length == 0) return 0;
  state.itemFiles = documents[0];
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const printPage = () => {
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Заказано / в пути',
    ignoreElements: [...hide_ths_print.value],
    font_size: '10pt'
  });
};

const updateData = async () => {
  state.loader = true;
  await stockOrderStore.fetchAllStockOrdersToWayPagination({
    page: state.currentPage
  });
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.getStockOrders.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getStockOrdersCount,
    allFilesLength: state.getStockOrders.length,
    state: state,
    scrollElement: '.scroll-table'
  });
};

onMounted(async () => {
  state.loader = true;

  materialStore.clearCascheMaterial();
  await materialStore.fetchGetAllShipmentsMaterial();

  stockOrderStore.clearStockOrders();
  await updateData();
  state.loader = false;
});
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
.main {
  width: fit-content;
}
.else {
  font-size: 30px;
  margin: 60px;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh !important;
  overflow-y: scroll;
}
/* ///////// */
.order-to-way {
}
.order-to-way__content {
}

.order-to-way__table {
  max-width: 1220px;
  max-height: calc(100vh - 200px);
  padding: 12px;
  background-color: var(--white);

  border-radius: 10px;
}

.order-to-way__table:has(.scroll-wrapper__track_vertical) {
  padding: 12px 1px 12px 12px;
}
</style>
