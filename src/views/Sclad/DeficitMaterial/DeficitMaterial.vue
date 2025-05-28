<template>
  <div data-testid="DeficitMaterial">
    <h3 data-testid="DeficitMaterial-Title">Дефицит материалов</h3>
    <div class="header_block" data-testid="DeficitMaterial-HeaderBlock">
      <p data-testid="DeficitMaterial-All-Paragraph">
        <label for="order1" data-testid="DeficitMaterial-All-Label"
          >Все:
        </label>
        <input
          type="radio"
          id="order1"
          name="order"
          @click="e => filterAll((e.target as HTMLInputElement).checked)"
          data-testid="DeficitMaterial-All-Radio"
        />
        <label data-testid="DeficitMaterial-Order-Label" for="order2"
          >Заказано:
        </label>
        <input
          type="radio"
          id="order2"
          name="order"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'yes')
          "
          data-testid="DeficitMaterial-Order-Radio"
        />
        <label data-testid="DeficitMaterial-NoOrder-Label" for="order3"
          >Не Заказано:
        </label>
        <input
          type="radio"
          id="order3"
          name="order"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'no')
          "
          data-testid="DeficitMaterial-NoOrder-Radio"
        />
        <label data-testid="DeficitMaterial-NoOrder-Deficit" for="order4"
          >Дефицит общий:
        </label>
        <input
          type="radio"
          id="order4"
          name="order"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'def')
          "
          data-testid="DeficitMaterial-Deficit-Radio"
        />
        <label data-testid="DeficitMaterial-DeficitByBuyers-Label" for="order5"
          >Дефицит по заказам покупателя:
        </label>
        <input
          type="radio"
          id="order5"
          name="order"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'ship')
          "
          data-testid="DeficitMaterial-DeficitByBuyers-Radio"
        />
        <label data-testid="DeficitMaterial-AllDeficit-Label" for="order6"
          >Все Дефициты:
        </label>
        <input
          type="radio"
          id="order6"
          name="order"
          @click="
            e => filterOrder((e.target as HTMLInputElement).checked, 'all_def')
          "
          data-testid="DeficitMaterial-AllDeficit-Radio"
        />
      </p>
    </div>

    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="DeficitMaterial-ShipmentList-Shipments"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="DeficitMaterial-ShipmentList-ShipmentsShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="DeficitMaterial-ShipmentList-ShipmentsClear"
      >
        Сбросить все фильтры
      </button>
    </div>

    <div
      style="width: max-content"
      data-testid="DeficitMaterial-ShipmentList-TableBlock"
    >
      <div
        class="scroll-table table_material"
        data-testid="DeficitMaterial-ShipmentList-TableWrapper"
      >
        <ShipmentList
          v-if="state.isShowShipments && !state.loader"
          :models-include="[IzdType.cbed, IzdType.detal, IzdType.product]"
          @unmount_set="unmount_order"
          @unmount_clear="unmount_clear"
          @update_data="clearAllMaterial"
          :byCustomer="['buyer']"
          data-testid="DeficitMaterial-ShipmentList-Table"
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
          :type_view="'def'"
          v-if="!state.loader"
          data-testid="DeficitMaterial-TableMaterial"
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
import { IzdType } from '@sep-erp-server/zod-shared';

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
