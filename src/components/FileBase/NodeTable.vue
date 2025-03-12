<template>
  <div data-testid="NodeTable-DivBfpOwnership" class="NodeTable-div-bfp">
    <h3 data-testid="NodeTable-DivBfpOwnership-Title">Принадлежность</h3>
    <div class="block scroll-table node_item">
      <h3
        class="link_h3"
        @click="state.showIzd = !state.showIzd"
        data-testid="NodeTable-DivBfpOwnership-ItemTitle"
      >
        Изделие {{ props.file.products ? props.file.products.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showIzd"
        data-testid="NodeTable-DivBfpOwnership-ItemContainer"
      >
        <table data-testid="NodeTable-DivBfpOwnership-ItemTable">
          <thead>
            <tr data-testid="NodeTable-DivBfpOwnership-ItemHeader">
              <th data-testid="NodeTable-DivBfpOwnership-ItemDesignation">
                Обозначение
              </th>
              <th data-testid="NodeTable-DivBfpOwnership-ItemName">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="product in props.file.products"
              :key="product.id"
              class="td-row"
              :data-testid="`NodeTable-DivBfpOwnership-ProductsRow${product.id}`"
            >
              <td
                :data-testid="`NodeTable-DivBfpOwnership-ProductsCell${product.id}`"
              >
                {{ product.designation }}
              </td>
              <td
                :data-testid="`NodeTable-DivBfpOwnership-ProductsCell${product.id}`"
              >
                {{ product.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="NodeTable-DivBfpOwnership-ProductsPlaceholder"
            >
              <td data-testid="NodeTable-DivBfpOwnership-ProductsEmpty1">
                ...
              </td>
              <td data-testid="NodeTable-DivBfpOwnership-ProductsEmpty2">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showSB = !state.showSB"
        data-testid="NodeTable-div-bfp-sb-group-title"
      >
        Сборочная единица {{ props.file.cbeds ? props.file.cbeds.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showSB"
        data-testid="NodeTable-divBfpSb-GroupContainer"
      >
        <table data-testid="NodeTable-div-bfp-sb-group-table">
          <thead>
            <tr class="td-row" data-testid="NodeTable-div-bfp-sb-group-header">
              <th data-testid="NodeTable-div-bfp-sb-group-designation">
                Обозначение
              </th>
              <th data-testid="NodeTable-div-bfp-sb-group-name">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="cbed in props.file.cbeds"
              :key="cbed.id"
              class="td-row"
              :data-testid="`NodeTable-DivBfpSb-groupRow${file.id}`"
            >
              <td
                :data-testid="`NodeTable-DivBfpSb-GroupDesignationCell${file.id}`"
              >
                {{ cbed.designation }}
              </td>
              <td :data-testid="`NodeTable-DivBfpSb-GroupNameCell${file.id}`">
                {{ cbed.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="NodeTable-DivBfpSb-GroupPlaceholder"
            >
              <td data-testid="NodeTable-DivBfpSb-GroupPlaceholderEmpty">
                ...
              </td>
              <td data-testid="NodeTable-DivBfpSb-GroupPlaceholderEmpty">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showDetal = !state.showDetal"
        data-testid="NodeTable-DivBfpDetal-GroupTitle"
      >
        Деталь {{ props.file.detals ? props.file.detals.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDetal"
        data-testid="NodeTable-DivBfpDetal-GroupContainer"
      >
        <table data-testid="NodeTable-DivBfpDetal-group-table">
          <thead>
            <tr class="td-row" data-testid="NodeTable-DivBfpDetal-group-header">
              <th data-testid="NodeTable-DivBfpDetal-group-articul">Артикул</th>
              <th data-testid="NodeTable-DivBfpDetal-group-name">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="detal in props.file.detals"
              :key="detal.id"
              class="td-row"
              @click="
                e => setDetals(detal, (e.target as HTMLElement).parentElement)
              "
            >
              <td
                :data-testid="`NodeTable-DivBfpDetal-GroupArticulCell${detal.id}`"
              >
                {{ detal.designation }}
              </td>
              <td
                :data-testid="`NodeTable-DivBfpDetal-GroupNameCell${detal.id}`"
              >
                {{ detal.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="NodeTable-DivBfpDetal-GroupPlaceholder"
            >
              <td data-testid="NodeTable-DivBfpDetal-GroupPlaceholderEmpty">
                ...
              </td>
              <td data-testid="NodeTable-DivBfpDetal-GroupPlaceholderEmpty">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showMat = !state.showMat"
        data-testid="ContentComponent-Material-title"
      >
        Материал {{ props.file.materials ? props.file.materials.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showMat"
        data-testid="ContentComponent-MaterialContainer"
      >
        <table data-testid="ContentComponent-Material-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Material-TableHeader">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Material-TableBody">
            <tr
              v-for="material in props.file.materials"
              :key="material.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Material-TableRow${material.id}`"
            >
              <td
                :data-testid="`ContentComponent-Material-TableName${material.id}`"
              >
                {{ material.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Material-TableEmpty"
            >
              <td data-testid="ContentComponent-Material-TableEmptyCell">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showEQ = !state.showEQ"
        data-testid="ContentComponent-Equipment-Title"
      >
        Оборудование
        {{ props.file.equipments ? props.file.equipments.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showEQ"
        data-testid="ContentComponent-EquipmentContainer"
      >
        <table data-testid="ContentComponent-Equipment-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Equipment-TableHeader">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Equipment-TableBody">
            <tr
              v-for="equipment in props.file.equipments"
              :key="equipment.id"
              class="td-row"
              @click="
                e => setEq(equipment, (e.target as HTMLElement).parentElement)
              "
              :data-testid="`ContentComponent-Equipment-TableRow${equipment.id}`"
            >
              <td
                :data-testid="`ContentComponent-Equipment-TableCell${equipment.id}`"
              >
                {{ equipment.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Equipment-TableRowLast"
            >
              <td data-testid="ContentComponent-Equipment-TableCellLast">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showProvider = !state.showProvider"
        data-testid="ContentComponent-Provider-Title"
      >
        Поставищики
        {{ props.file.providers ? props.file.providers.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showProvider"
        data-testid="ContentComponent-ProviderContainer"
      >
        <table data-testid="ContentComponent-Provider-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Provider-TableHeader">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Provider-TableBody">
            <tr
              v-for="provider in props.file.providers"
              :key="provider.id"
              class="td-row"
              @click="
                e =>
                  setProvider(provider, (e.target as HTMLElement).parentElement)
              "
              :data-testid="`ContentComponent-Provider-TableRow${provider.id}`"
            >
              <td
                :data-testid="`ContentComponent-Provider-TableCell${provider.id}`"
              >
                {{ provider.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Provider-TableRowLast"
            >
              <td data-testid="ContentComponent-Provider-TableRowLast">...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showUsers = !state.showUsers"
        data-testid="ContentComponent-User-Title"
      >
        Пользователи {{ props.file.users ? props.file.users.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showUsers"
        data-testid="ContentComponent-UserContainer"
      >
        <table data-testid="ContentComponent-User-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-User-TableHeader">Инициалы</th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-User-TableBody">
            <tr
              v-for="user in props.file.users"
              :key="user.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-User-TableRow${user.id}`"
            >
              <td :data-testid="`ContentComponent-User-TableCell${user.id}`">
                {{ user.initial }}
              </td>
            </tr>
            <tr class="td-row" data-testid="ContentComponent-User-TableRowLast">
              <td data-testid="ContentComponent-User-TableCellLast">...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showInstrument = !state.showInstrument"
        data-testid="ContentComponent-Instrument-Title"
      >
        Инструмент и оснастка
        {{ props.file.instrument ? props.file.instrument.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showInstrument"
        data-testid="ContentComponent-InstrumentContainer"
      >
        <table data-testid="ContentComponent-Instrument-Table">
          <thead data-testid="ContentComponent-Instrument-TableHeader">
            <tr
              class="td-row"
              data-testid="ContentComponent-Instrument-TableRow"
            >
              <th data-testid="ContentComponent-Instrument-HeaderInitials">
                Инициалы
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Instrument-TableBody">
            <tr
              v-for="instr in props.file.instrument"
              :key="instr.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Instrument-TableRow${instr.id}`"
            >
              <td
                :data-testid="`ContentComponent-Instrument-TableCell${instr.id}`"
              >
                {{ instr.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Instrument-TableRowLast"
            >
              <td data-testid="ContentComponent-Instrument-TableCellLast">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showInventary = !state.showInventary"
        data-testid="ContentComponent-Inventary-title"
      >
        Техника и Инвентарь
        {{ props.file.inventary ? props.file.inventary.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showInventary"
        data-testid="ContentComponent-InventaryContainer"
      >
        <table data-testid="ContentComponent-Inventary-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Inventary-TableHeader">
                Инициалы
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Inventary-TableBody">
            <tr
              v-for="inv in props.file.inventary"
              :key="inv.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Inventary-TableRow${inv.id}`"
            >
              <td
                :data-testid="`ContentComponent-Inventary-TableCell${inv.id}`"
              >
                {{ inv.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Inventary-TableRowLast"
            >
              <td data-testid="ContentComponent-Inventary-TableCellLast">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showShipments = !state.showShipments"
        data-testid="ContentComponent-Shipments-Title"
      >
        Задачи на отгрузку
        {{ props.file.shipments ? props.file.shipments.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showShipments"
        data-testid="ContentComponent-ShipmentsContainer"
      >
        <table data-testid="ContentComponent-Shipments-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Shipments-TablHeader">
                Номер заказа
              </th>
              <th data-testid="ContentComponent-Shipments-TableHeaderDate">
                Дата отгрузки
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Shipments-TableBody">
            <tr
              v-for="shipment in props.file.shipments"
              :key="shipment.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Shipments-TableRow${shipment.id}`"
            >
              <td
                :data-testid="`ContentComponent-Shipments-TableCellNumber${shipment.id}`"
              >
                {{ shipment.number_order }}
              </td>
              <td
                :data-testid="`ContentComponent-Shipments-TableCellDate${shipment.id}`"
              >
                {{ dateToFormat(shipment.date_shipments) }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Shipments-TableRowLast"
            >
              <td data-testid="ContentComponent-Shipments-TableCellLast">
                ...
              </td>
              <td data-testid="ContentComponent-Shipments-TableCellLastDate">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showDelivery = !state.showDelivery"
        data-testid="ContentComponent-Delivery-Title"
      >
        Поставки {{ props.file.deliveries ? props.file.deliveries.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDelivery"
        data-testid="ContentComponent-DeliveryContainer"
      >
        <table data-testid="ContentComponent-Delivery-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Delivery-TableHeader">
                Номер чека
              </th>
              <th data-testid="ContentComponent-Delivery-TableHeaderDate">
                Дата отгрузки
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Delivery-TableBody">
            <tr
              v-for="(delivery, inx) in props.file.deliveries"
              :key="inx"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Delivery-TableRow${delivery.id}`"
            >
              <td
                :data-testid="`ContentComponent-Delivery-TableCellNumber${delivery.id}`"
              >
                {{ delivery.number_check }}
              </td>
              <td
                :data-testid="`ContentComponent-Delivery-TableCellDate${delivery.id}`"
              >
                {{ delivery.date_shipments }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Delivery-TableRowLast"
            >
              <td data-testid="ContentComponent-Delivery-TableCellLast">...</td>
              <td data-testid="ContentComponent-Delivery-TableCellLastDate">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showIssues = !state.showIssues"
        data-testid="ContentComponent-Issues-Title"
      >
        Задачи {{ props.file.issues ? props.file.issues.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDelivery"
        data-testid="ContentComponent-IssuesContainer"
      >
        <table data-testid="ContentComponent-Issues-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Issues-table-header">
                Названия
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Issues-table-body">
            <tr
              v-for="issue in props.file.issues"
              :key="issue"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Issues-TableRow${issue.id}`"
            >
              <td :data-testid="`ContentComponent-Issues-TableCell${issue.id}`">
                {{ issue.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Issues-TableRowLast"
            >
              <td data-testid="ContentComponent-Issues-TableCellLast">...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showWaybill = !state.showWaybill"
        data-testid="ContentComponent-Waybill-Title"
      >
        Накладная {{ props.file.waybills ? props.file.waybills.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showWaybill"
        data-testid="ContentComponent-WaybillContainer"
      >
        <table data-testid="ContentComponent-Waybill-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Waybill-TableHeader">
                Названия
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Waybill-TableBody">
            <tr
              v-for="waybill in props.file.waybills"
              :key="waybill.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Waybill-TableRow${waybill.id}`"
            >
              <td
                :data-testid="`ContentComponent-Waybill-TableCell${waybill.id}`"
              >
                {{ waybill.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Waybill-TableRowLast"
            >
              <td data-testid="ContentComponent-Waybill-TableCellLast">...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showBuyers = !state.showBuyers"
        data-testid="ContentComponent-Buyers-Title"
      >
        Покупатели {{ props.file.buyers ? props.file.buyers.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showBuyers"
        data-testid="ContentComponent-BuyersContainer"
      >
        <table data-testid="ContentComponent-Buyers-Table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Buyers-TableHeader">
                Названия
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Buyers-TableBody">
            <tr
              v-for="buyer in props.file.buyers"
              :key="buyer.id"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              :data-testid="`ContentComponent-Buyers-tableRow${buyer.id}`"
            >
              <td :data-testid="`ContentComponent-Buyers-TableCell${buyer.id}`">
                {{ buyer.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Buyers-TableRowLast"
            >
              <td data-testid="ContentComponent-Buyers-TableCellLast">...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control" data-testid="ContentComponent-ButtonControl">
        <button class="btn-small" data-testid="ContentComponent-Save-Button">
          Сохранить в виде отчета EXCEL
        </button>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
      v-if="state.parametrs_detal"
      :data-testid="`ContentComponent-ModalDetal${state.parametrs_detal}`"
    />
    <EquipmentModal
      :key="state.eqModalKey"
      v-if="state.eq_modal_id"
      :id="state.eq_modal_id"
      :data-testid="`ContentComponent-EquipmentModal${state.eq_modal_id}`"
    />
    <ModalProvider
      :allProvider="state.provider"
      :key="state.keyProvidersModal"
      v-if="state.provider"
      :data-testid="`ContentComponent-ModalProvider${state.keyProvidersModal}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { dateToFormat, eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import EquipmentModal from '@/components/Equipment/ModalInformation';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { reactive } from 'vue';
import { INodeTableProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<INodeTableProps>(), {});

const state = reactive({
  showIzd: false,
  showSB: false,
  showDetal: false,
  showMat: false,
  showEQ: false,
  showProvider: false,
  showUsers: false,
  showBuyers: false,
  showWaybill: false,
  showInstrument: false,
  showInventary: false,
  showShipments: false,
  showDelivery: false,
  showIssues: false,

  tr: null,

  detalModalKey: random(1, 999),
  parametrs_detal: null,

  eqModalKey: random(1, 999),
  eq_modal_id: null,

  keyProvidersModal: random(10, 999),
  provider: null
});

const setTr = e => {
  state.tr = eSelectSpan(state.tr, e);
};

const setDetals = (detal, e) => {
  setTr(e);
  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const setEq = (eq, e) => {
  setTr(e);
  state.eq_modal_id = eq.id;
  state.eqModalKey = random(1, 999);
};

const setProvider = (provider, e) => {
  setTr(e);
  state.provider = [provider];
  state.keyProvidersModal = random(1, 999);
};
</script>

<style scoped>
.right-div-bfp {
  width: 414px;
  margin-left: 10px;
}
th {
  width: 350px;
}
.node_item {
  width: 400px;
  height: 700px;
}
.table-fbp {
  width: 100%;
  max-height: 250px;
  height: auto;
}
</style>
