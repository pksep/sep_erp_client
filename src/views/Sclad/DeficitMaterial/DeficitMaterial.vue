<template>
  <div data-testid="DeficitMaterial">
    <h3 data-testid="DeficitMaterial-Title">Дефицит материалов</h3>
    <div class="header_block" data-testid="DeficitMaterial-HeaderBlock">
      <p data-testid="DeficitMaterial-All-Paragraph">
        <label data-testid="DeficitMaterial-All-Label" for="order1"
          >Все:
        </label>
        <input
          id="order1"
          data-testid="DeficitMaterial-All-Radio"
          name="order"
          type="radio"
          @click="e => filterAll((e.target as HTMLInputElement).checked)"
        />
        <label data-testid="DeficitMaterial-Order-Label" for="order2"
          >Заказано:
        </label>
        <input
          id="order2"
          data-testid="DeficitMaterial-Order-Radio"
          name="order"
          type="radio"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'yes')
          "
        />
        <label data-testid="DeficitMaterial-NoOrder-Label" for="order3"
          >Не Заказано:
        </label>
        <input
          id="order3"
          data-testid="DeficitMaterial-NoOrder-Radio"
          name="order"
          type="radio"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'no')
          "
        />
        <label data-testid="DeficitMaterial-NoOrder-Deficit" for="order4"
          >Дефицит общий:
        </label>
        <input
          id="order4"
          data-testid="DeficitMaterial-Deficit-Radio"
          name="order"
          type="radio"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'def')
          "
        />
        <label data-testid="DeficitMaterial-DeficitByBuyers-Label" for="order5"
          >Дефицит по заказам покупателя:
        </label>
        <input
          id="order5"
          data-testid="DeficitMaterial-DeficitByBuyers-Radio"
          name="order"
          type="radio"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'ship')
          "
        />
        <label data-testid="DeficitMaterial-AllDeficit-Label" for="order6"
          >Все Дефициты:
        </label>
        <input
          id="order6"
          data-testid="DeficitMaterial-AllDeficit-Radio"
          name="order"
          type="radio"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'all_def')
          "
        />
      </p>
    </div>

    <div
      data-testid="DeficitMaterial-ShipmentList-Shipments"
      style="margin-top: 20px; display: flex; gap: 10px"
    >
      <button
        data-testid="DeficitMaterial-ShipmentList-ShipmentsShow"
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        data-testid="DeficitMaterial-ShipmentList-ShipmentsClear"
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
      >
        Сбросить все фильтры
      </button>
    </div>

    <div
      data-testid="DeficitMaterial-ShipmentList-TableBlock"
      style="width: max-content"
    >
      <div
        class="scroll-table table_material"
        data-testid="DeficitMaterial-ShipmentList-TableWrapper"
      >
        <ShipmentList
          v-if="state.isShowShipments && !state.loader"
          data-testid="DeficitMaterial-ShipmentList-Table"
          :byCustomer="['buyer']"
          :models-include="[IzdType.cbed, IzdType.detal, IzdType.product]"
          @unmount_set="unmount_order"
          @unmount_clear="unmount_clear"
          @update_data="clearAllMaterial"
        />

        <div class="typemateiral-body">
          <h4>Фильтр по категориям</h4>
          <div class="menu_span" @click="isShowTableFilter">
            <span>{{
              state.is_show_table_filter ? 'Скрыть' : 'Показать'
            }}</span>
          </div>
          <TableTypeMaterial
            v-if="!state.loader && state.is_show_table_filter"
            data-testid="DeficitMaterial-TableTypeMaterial"
          />
        </div>
        <TableMaterial
          v-if="!state.loader"
          data-testid="DeficitMaterial-TableMaterial"
          :type_view="'def'"
        />
      </div>
      <div class="container__out-btn-control">
        <div class="btn-control out-btn-control wh_80p">
          <button
            class="btn-small"
            @click="exportExcel"
            data-testid="DeficitMaterial-ExportExcelButton"
          >
            Выгрузка в Excel
          </button>
          <button
            class="btn-small"
            @click="printPage"
            data-testid="DeficitMaterial-PrintReportButton"
          >
            Печать отчета
          </button>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="DeficitMaterial-Loader" />
  </div>
</template>
<script setup lang="ts">
import * as XLSX from 'xlsx';
import print from 'print-js';
import TableMaterial from '@/components/Sclad/DeficitMaterial/TableMaterial';
import TableTypeMaterial from '@/components/Sclad/DeficitMaterial/TableTypeMaterial';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { reactive, ref } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useDeficitStore } from '@/stores/deficit';
import { IzdType } from '@pksep/zod-shared';

const deficitStore = useDeficitStore();
const materialStore = useMaterialStore();

const state = reactive({
  filter_order: false,
  all_type_order: true,
  loader: false,

  is_show_table_filter: true,
  isShowShipments: false
});

const shipmentListRef = ref(null);

const unmount_order = order => {
  materialStore.filterMaterialBySpetification([
    ...order.cbed_ids,
    order.product_id,
    order.detal_ids
  ]);
};

const unmount_clear = async () => {
  state.loader = true;
  setTimeout(() => (state.loader = false), 1000);
};

const printPage = () => {
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Дефицит материалов',
    ignoreElements: ['operation', 'doc', 'discription'],
    font_size: '10pt'
  });
};

const clearAllMaterial = async () => {
  state.loader = true;
  materialStore.clearMaterial();
  await deficitStore.fetchGetAllDeficitPPM();
  state.loader = false;
};

const exportExcel = () => {
  const workbook = XLSX.utils.table_to_book(
    document.getElementById('tablebody'),
    {
      header: ['dsf', 'fdg'],
      sheet: 'Дефицит Материалов'
    }
  );

  const wscols = [{ wch: 1 }, { wch: 40 }];
  workbook.Sheets['Дефицит Материалов']['!cols'] = wscols;
  workbook.Sheets['Дефицит Материалов']['!cols'][0] = { hidden: true };
  workbook.Sheets['Дефицит Материалов']['!cols'][2] = { hidden: true };
  workbook.Sheets['Дефицит Материалов']['!cols'][3] = { hidden: true };
  workbook.Sheets['Дефицит Материалов']['!cols'][17] = { wch: 15 };
  workbook.Sheets['Дефицит Материалов']['!cols'][18] = { hidden: true };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };

  const wbout = XLSX.write(workbook, wopts);

  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
};

const filterOrder = (check, val) => {
  state.all_type_order = !check;
  materialStore.filterMaterialStatus({ status: 'order', val });
};

const filterAll = val => {
  state.filter_order = false;
  materialStore.filterMaterialStatus({ status: 'all', val });
};

const isShowTableFilter = () => {
  state.is_show_table_filter = !state.is_show_table_filter;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllMaterial();
};
</script>

<style scoped>
.table_material {
  display: flex;
  width: fit-content;
  height: 70vh;
}
.table_material > div:first-child {
  margin-top: 10px;
}
table {
  height: fit-content;
}

.header_block {
  display: flex;
}
label {
  cursor: pointer;
  user-select: none;
}
.typemateiral-body {
  position: relative;
  width: fit-content;
  margin-left: 10px;
  background: #fff;
}
.typemateiral-body > div {
  background: #fff;
}
.typemateiral-body > .menu_span span {
  font-weight: bold;
  cursor: pointer;
  text-transform: uppercase;
}
.typemateiral-body > .menu_span {
  margin: 0px;
}

.typemateiral-body > h4 {
  margin: 0px;
}
</style>
