<template>
  <div>
    <h3>Дефицит материалов</h3>
    <div class="header_block">
      <p>
        <label for="order1">Все: </label>
        <input
          type="radio"
          id="order1"
          name="order"
          @click="(e) => filterAll(e.target.checked)"
        />
        <label for="order2">Заказано: </label>
        <input
          type="radio"
          id="order2 "
          name="order"
          @click="(e) => filterOrder(e.target.checked, 'yes')"
        />
        <label for="order3">Не Заказано: </label>
        <input
          type="radio"
          id="order3"
          name="order"
          @click="(e) => filterOrder(e.target.checked, 'no')"
        />
        <label for="order4">Дефицит общий: </label>
        <input
          type="radio"
          id="order4"
          name="order"
          @click="(e) => filterOrder(e.target.checked, 'def')"
        />
        <label for="order5">Дефицит по заказам покупателя: </label>
        <input
          type="radio"
          id="order5"
          name="order"
          @click="(e) => filterOrder(e.target.checked, 'ship')"
        />
        <label for="order6">Все Дефициты: </label>
        <input
          type="radio"
          id="order6"
          name="order"
          @click="(e) => filterOrder(e.target.checked, 'all_def')"
        />
      </p>
    </div>

    <div style="width: max-content">
      <div class="scroll-table table_material">
        <div>
          <ShipmentList
            @unmount_set="unmount_order"
            @unmount_clear="unmount_clear"
            :getShipments="getShipments"
            :acess="
              hasRoleAcess('sclad', 'changeEverything', 'deficitMaterial', true)
            "
          />
        </div>

        <div class="typemateiral-body">
          <h4>Фильтр по категориям</h4>
          <div class="menu_span" @click="isShowTableFilter">
            <span>{{ is_show_table_filter ? 'Скрыть' : 'Показать' }}</span>
          </div>
          <TableTypeMaterial v-if="!loader && is_show_table_filter" />
        </div>
        <TableMaterial :type_view="'def'" v-if="!loader" />
      </div>
      <div class="container__out-btn-control">
        <div class="btn-control out-btn-control wh_80p">
          <button class="btn-small" @click="exportExcel">
            Выгрузка в Excel
          </button>
          <button class="btn-small" @click="printPage">Печать отчета</button>
        </div>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import * as XLSX from 'xlsx';
import print from 'print-js';
import TableMaterial from './TableMaterial';
import TableTypeMaterial from './TableTypeMaterial';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import {
  parsMaterialFromDetal,
  parsMaterialFromCbedAndProduct,
} from '../../../js/edizm';

export default {
  data() {
    return {
      filter_order: false,
      all_type_order: true,
      loader: false,

      is_show_table_filter: true,
    };
  },
  components: {
    TableTypeMaterial,
    TableMaterial,
    ShipmentList,
  },
  computed: mapGetters(['getShipments', 'hasRoleAcess']),
  methods: {
    ...mapMutations(['filterMaterialStatus', 'filterMaterialBySpetification']),
    ...mapActions(['fetchAllShipmentsNoStatus', 'fetchGetAllDeficitPPM']),
    unmount_order(order) {
      if (!order) return false;
      const { detals, cbeds, product } = order;
      const materialListOne = parsMaterialFromDetal(detals);
      const materialListTwo = parsMaterialFromCbedAndProduct([
        ...cbeds,
        product,
      ]);

      let materials = [];
      if (materialListOne) materials = materials.concat(materialListOne);
      if (materialListTwo) materials = materials.concat(materialListTwo);

      this.filterMaterialBySpetification(materials);
    },
    async unmount_clear() {
      this.loader = true;
      setTimeout(() => (this.loader = false), 1000);
    },
    printPage() {
      print({
        printable: 'tablebody',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Дефицит материалов',
        ignoreElements: ['operation', 'doc', 'discription'],
        font_size: '10pt',
      });
    },
    exportExcel() {
      const workbook = XLSX.utils.table_to_book(
        document.getElementById('tablebody'),
        {
          header: ['dsf', 'fdg'],
          sheet: 'Дефицит Материалов',
        },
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
        type: 'base64',
      };
      const wbout = XLSX.write(workbook, wopts);
      const mediaType =
        'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
        wbout;
      window.location.href = mediaType;
    },
    filterOrder(check, val) {
      this.all_type_order = !check;
      this.filterMaterialStatus({ status: 'order', val });
    },
    filterAll(val) {
      this.filter_order = false;
      this.filterMaterialStatus({ status: 'all', val });
    },
    isShowTableFilter() {
      this.is_show_table_filter = !this.is_show_table_filter;
    },
  },
  async mounted() {
    await this.fetchAllShipmentsNoStatus();
  },
};
</script>

<style scoped>
.table_material {
  display: flex;
  width: fit-content;
}
.table_material > div:first-child {
  display: flex;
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
