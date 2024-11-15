<template>
  <div class="main">
    <h3>Заказано / в пути</h3>
    <div v-if="state.getAllMaterials.length || state.getStockOrders.length">
      <div
        class="scroll-table table_material"
        v-if="state.getAllMaterials.length"
      >
        <TableObjects @unmount="unmount_table" />

        <table>
          <thead>
            <tr>
              <th>№</th>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th style="width: 10px">Планируемый приход</th>
              <th>Дата прихода</th>
              <th style="width: 120px">
                План. остаток после план прихода и план. расхода
              </th>
              <th>Поставщик</th>
              <th>№ счета</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(subtypeMaterial, inx) of state.getAllMaterials"
              :key="subtypeMaterial"
            >
              <td class="center">{{ (state.inxMet = inx + 1) }}</td>
              <td
                @click="e => setMaterial(subtypeMaterial, e.target)"
                class="td-row"
              >
                {{ subtypeMaterial.name }}
              </td>
              <td class="center" v-html="getComing(subtypeMaterial, 'ez')"></td>
              <td class="center">{{ getComing(subtypeMaterial, 'kol') }}</td>
              <td class="center">
                {{
                  subtypeMaterial.dev ? subtypeMaterial.dev.date_shipments : ''
                }}
              </td>
              <td class="center">{{ materialOstat(subtypeMaterial) }}</td>
              <td>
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
      >
        <table id="tablebody">
          <thead>
            <tr class="fixed_table">
              <th>№</th>
              <th>№ Заказа</th>
              <th>Дата создания</th>
              <th>Тип Заказа</th>
              <th>Наименование поставщика</th>
              <th>№ счета и Дата</th>
              <th>Сумма, руб.</th>
              <th>Статус</th>
              <th id="th9">Подробнее</th>
            </tr>
          </thead>
          <tbody v-for="(works, inx) of state.getStockOrders" :key="works">
            <tr class="td-row" @click="setWorkers(works)">
              <td class="center">
                {{ (state.inxWork = inx + 1 + state.inxMet) }}
              </td>
              <td class="center">{{ works.number_order }}</td>
              <!-- Номер заказа -->
              <td class="center">{{ dateToFormat(works.date_order) }}</td>
              <!-- Дата заказа -->
              <td class="center bold">
                {{ works.type == 'metall' ? 'M' : 'С' }}
              </td>
              <!-- Тип Заказа -->
              <td class="center">склад</td>
              <!-- Поставщик -->
              <td class="center">{{ dateToFormat(works.date_order) }}</td>
              <!-- Номер счета и дата -->
              <td class="center">-</td>
              <!-- Сумма -->
              <td>В работе</td>
              <!-- Статус -->
              <td id="th9" class="center tooltip">
                <!-- Подробнее -->
                <div class="tooltiptext">
                  <table>
                    <tbody>
                      <tr>
                        <th>Обозначение</th>
                        <th>Наименование</th>
                        <th>Кол-во</th>
                        <th>Примечание</th>
                      </tr>
                    </tbody>

                    <tbody v-for="obj of works.items" :key="obj">
                      <tr>
                        <td>
                          {{ returnTypeObj(obj).designation }}
                        </td>
                        <td>{{ returnTypeObj(obj)?.name }}</td>
                        <td>
                          {{ returnTypeObj(obj)?.shipments_kolvo }}
                        </td>
                        <td>{{ returnTypeObj(obj)?.description }}</td>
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
        <button class="btn-small" @click="printPage">Печать отчета</button>
      </div>
    </div>
    <div v-else class="center">Ничего не найдено...</div>
    <Loader v-if="state.loader" />

    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan, dateToFormat } from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable';
import { reactive, onMounted, computed } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import print from 'print-js';
import { usePrintTable } from '@/extensions/use-print-table';

const stockOrderStore = useStockOrderStore();
const materialStore = useMaterialStore();

const state = reactive({
  currentPage: 0,
  isScrolling: false,

  span: null,
  instansLet: 0,

  material: null,
  span_material: null,

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  select_worker: null,
  inxMet: 0,
  inxWork: 0,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount)
});

const { hide_ths_print } = usePrintTable(['th9']);

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const setWorkers = workers => {
  console.log(workers);
};

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const unmount_table = data => {
  console.log(data);
};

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
    scrollElement: '.scroll-table',
    el: document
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
</style>
