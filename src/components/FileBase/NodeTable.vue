<template>
  <div class="right-div-bfp">
    <h3 data-testid="right-div-bfp-ownership-title">Принадлежность</h3>
    <div class="block scroll-table node_item">
      <h3
        class="link_h3"
        @click="state.showIzd = !state.showIzd"
        data-testid="right-div-bfp-ownership-item-title"
      >
        Изделие {{ props.file.products ? props.file.products.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showIzd"
        data-testid="right-div-bfp-ownership-item-container"
      >
        <table data-testid="right-div-bfp-ownership-item-table">
          <thead>
            <tr data-testid="right-div-bfp-ownership-item-header">
              <th data-testid="right-div-bfp-ownership-item-designation">
                Обозначение
              </th>
              <th data-testid="right-div-bfp-ownership-item-name">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="product in props.file.products"
              :key="product"
              class="td-row"
              data-testid="right-div-bfp-ownership-item-row"
            >
              <td data-testid="right-div-bfp-ownership-item-designation-cell">
                {{ product.designation }}
              </td>
              <td data-testid="right-div-bfp-ownership-item-name-cell">
                {{ product.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="right-div-bfp-ownership-item-placeholder"
            >
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showSB = !state.showSB"
        data-testid="right-div-bfp-sb-group-title"
      >
        Сборочная единица {{ props.file.cbeds ? props.file.cbeds.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showSB"
        data-testid="right-div-bfp-sb-group-container"
      >
        <table data-testid="right-div-bfp-sb-group-table">
          <thead>
            <tr class="td-row" data-testid="right-div-bfp-sb-group-header">
              <th data-testid="right-div-bfp-sb-group-designation">
                Обозначение
              </th>
              <th data-testid="right-div-bfp-sb-group-name">Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="cbed in props.file.cbeds"
              :key="cbed"
              class="td-row"
              data-testid="right-div-bfp-sb-group-row"
            >
              <td data-testid="right-div-bfp-sb-group-designation-cell">
                {{ cbed.designation }}
              </td>
              <td data-testid="right-div-bfp-sb-group-name-cell">
                {{ cbed.name }}
              </td>
            </tr>
            <tr class="td-row" data-testid="right-div-bfp-sb-group-placeholder">
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showDetal = !state.showDetal"
        data-testid="right-div-bfp-detal-group-title"
      >
        Деталь {{ props.file.detals ? props.file.detals.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDetal"
        data-testid="right-div-bfp-detal-group-container"
      >
        <table data-testid="right-div-bfp-detal-group-table">
          <thead>
            <tr class="td-row" data-testid="right-div-bfp-detal-group-header">
              <th data-testid="right-div-bfp-detal-group-articul">Артикул</th>
              <th data-testid="right-div-bfp-detal-group-name">Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="detal in props.file.detals"
              :key="detal"
              class="td-row"
              data-testid="right-div-bfp-detal-group-row"
              @click="
                e => setDetals(detal, (e.target as HTMLElement).parentElement)
              "
            >
              <td data-testid="right-div-bfp-detal-group-articul-cell">
                {{ detal.designation }}
              </td>
              <td data-testid="right-div-bfp-detal-group-name-cell">
                {{ detal.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="right-div-bfp-detal-group-placeholder"
            >
              <td>...</td>
              <td>...</td>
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
        data-testid="ContentComponent-Material-container"
      >
        <table data-testid="ContentComponent-Material-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Material-table-header">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Material-table-body">
            <tr
              v-for="material in props.file.materials"
              :key="material"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Material-table-row"
            >
              <td data-testid="ContentComponent-Material-table-cell">
                {{ material.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Material-table-row-last"
            >
              <td data-testid="ContentComponent-Material-table-cell-last">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showEQ = !state.showEQ"
        data-testid="ContentComponent-Equipment-title"
      >
        Оборудование
        {{ props.file.equipments ? props.file.equipments.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showEQ"
        data-testid="ContentComponent-Equipment-container"
      >
        <table data-testid="ContentComponent-Equipment-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Equipment-table-header">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Equipment-table-body">
            <tr
              v-for="equipment in props.file.equipments"
              :key="equipment"
              class="td-row"
              @click="
                e => setEq(equipment, (e.target as HTMLElement).parentElement)
              "
              data-testid="ContentComponent-Equipment-table-row"
            >
              <td data-testid="ContentComponent-Equipment-table-cell">
                {{ equipment.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Equipment-table-row-last"
            >
              <td data-testid="ContentComponent-Equipment-table-cell-last">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showProvider = !state.showProvider"
        data-testid="ContentComponent-Provider-title"
      >
        Поставищики
        {{ props.file.providers ? props.file.providers.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showProvider"
        data-testid="ContentComponent-Provider-container"
      >
        <table data-testid="ContentComponent-Provider-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Provider-table-header">
                Наименование
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Provider-table-body">
            <tr
              v-for="provider in props.file.providers"
              :key="provider"
              class="td-row"
              @click="
                e =>
                  setProvider(provider, (e.target as HTMLElement).parentElement)
              "
              data-testid="ContentComponent-Provider-table-row"
            >
              <td data-testid="ContentComponent-Provider-table-cell">
                {{ provider.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Provider-table-row-last"
            >
              <td data-testid="ContentComponent-Provider-table-cell-last">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showUsers = !state.showUsers"
        data-testid="ContentComponent-User-title"
      >
        Пользователи {{ props.file.users ? props.file.users.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showUsers"
        data-testid="ContentComponent-User-container"
      >
        <table data-testid="ContentComponent-User-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-User-table-header">Инициалы</th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-User-table-body">
            <tr
              v-for="user in props.file.users"
              :key="user"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-User-table-row"
            >
              <td data-testid="ContentComponent-User-table-cell">
                {{ user.initial }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-User-table-row-last"
            >
              <td data-testid="ContentComponent-User-table-cell-last">...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3
        class="link_h3"
        @click="state.showInstrument = !state.showInstrument"
        data-testid="ContentComponent-Instrument-title"
      >
        Инструмент и осnatка
        {{ props.file.instrument ? props.file.instrument.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showInstrument"
        data-testid="ContentComponent-Instrument-container"
      >
        <table data-testid="ContentComponent-Instrument-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Instrument-table-header">
                Инициалы
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Instrument-table-body">
            <tr
              v-for="instr in props.file.instrument"
              :key="instr"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Instrument-table-row"
            >
              <td data-testid="ContentComponent-Instrument-table-cell">
                {{ instr.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Instrument-table-row-last"
            >
              <td data-testid="ContentComponent-Instrument-table-cell-last">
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
        data-testid="ContentComponent-Inventary-container"
      >
        <table data-testid="ContentComponent-Inventary-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Inventary-table-header">
                Инициалы
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Inventary-table-body">
            <tr
              v-for="inv in props.file.inventary"
              :key="inv"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Inventary-table-row"
            >
              <td data-testid="ContentComponent-Inventary-table-cell">
                {{ inv.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Inventary-table-row-last"
            >
              <td data-testid="ContentComponent-Inventary-table-cell-last">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showShipments = !state.showShipments"
        data-testid="ContentComponent-Shipments-title"
      >
        Задачи на отгрузку
        {{ props.file.shipments ? props.file.shipments.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showShipments"
        data-testid="ContentComponent-Shipments-container"
      >
        <table data-testid="ContentComponent-Shipments-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Shipments-table-header">
                Номер заказа
              </th>
              <th data-testid="ContentComponent-Shipments-table-header-date">
                Дата отгрузки
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Shipments-table-body">
            <tr
              v-for="shipment in props.file.shipments"
              :key="shipment"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Shipments-table-row"
            >
              <td data-testid="ContentComponent-Shipments-table-cell-number">
                {{ shipment.number_order }}
              </td>
              <td data-testid="ContentComponent-Shipments-table-cell-date">
                {{ dateToFormat(shipment.date_shipments) }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Shipments-table-row-last"
            >
              <td data-testid="ContentComponent-Shipments-table-cell-last">
                ...
              </td>
              <td data-testid="ContentComponent-Shipments-table-cell-last-date">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showDelivery = !state.showDelivery"
        data-testid="ContentComponent-Delivery-title"
      >
        Поставки {{ props.file.deliveries ? props.file.deliveries.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDelivery"
        data-testid="ContentComponent-Delivery-container"
      >
        <table data-testid="ContentComponent-Delivery-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Delivery-table-header">
                Номер чека
              </th>
              <th data-testid="ContentComponent-Delivery-table-header-date">
                Дата отгрузки
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Delivery-table-body">
            <tr
              v-for="(delivery, inx) in props.file.deliveries"
              :key="inx"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Delivery-table-row"
            >
              <td data-testid="ContentComponent-Delivery-table-cell-number">
                {{ delivery.number_check }}
              </td>
              <td data-testid="ContentComponent-Delivery-table-cell-date">
                {{ delivery.date_shipments }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Delivery-table-row-last"
            >
              <td data-testid="ContentComponent-Delivery-table-cell-last">
                ...
              </td>
              <td data-testid="ContentComponent-Delivery-table-cell-last-date">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showIssues = !state.showIssues"
        data-testid="ContentComponent-Issues-title"
      >
        Задачи {{ props.file.issues ? props.file.issues.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDelivery"
        data-testid="ContentComponent-Issues-container"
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
              data-testid="ContentComponent-Issues-table-row"
            >
              <td data-testid="ContentComponent-Issues-table-cell">
                {{ issue.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Issues-table-row-last"
            >
              <td data-testid="ContentComponent-Issues-table-cell-last">...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showWaybill = !state.showWaybill"
        data-testid="ContentComponent-Waybill-title"
      >
        Накладная {{ props.file.waybills ? props.file.waybills.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showWaybill"
        data-testid="ContentComponent-Waybill-container"
      >
        <table data-testid="ContentComponent-Waybill-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Waybill-table-header">
                Названия
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Waybill-table-body">
            <tr
              v-for="waybill in props.file.waybills"
              :key="waybill"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Waybill-table-row"
            >
              <td data-testid="ContentComponent-Waybill-table-cell">
                {{ waybill.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Waybill-table-row-last"
            >
              <td data-testid="ContentComponent-Waybill-table-cell-last">
                ...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showBuyers = !state.showBuyers"
        data-testid="ContentComponent-Buyers-title"
      >
        Покупатели {{ props.file.buyers ? props.file.buyers.length : '' }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showBuyers"
        data-testid="ContentComponent-Buyers-container"
      >
        <table data-testid="ContentComponent-Buyers-table">
          <thead>
            <tr class="td-row">
              <th data-testid="ContentComponent-Buyers-table-header">
                Названия
              </th>
            </tr>
          </thead>
          <tbody data-testid="ContentComponent-Buyers-table-body">
            <tr
              v-for="buyer in props.file.buyers"
              :key="buyer"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
              data-testid="ContentComponent-Buyers-table-row"
            >
              <td data-testid="ContentComponent-Buyers-table-cell">
                {{ buyer.name }}
              </td>
            </tr>
            <tr
              class="td-row"
              data-testid="ContentComponent-Buyers-table-row-last"
            >
              <td data-testid="ContentComponent-Buyers-table-cell-last">...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small" data-testid="ContentComponent-save-button">
          Сохранить в виде отчета EXEL
        </button>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
      v-if="state.parametrs_detal"
      data-testid="ContentComponent-ModalDetal"
    />
    <EquipmentModal
      :key="state.eqModalKey"
      v-if="state.eq_modal_id"
      :id="state.eq_modal_id"
      data-testid="ContentComponent-EquipmentModal"
    />
    <ModalProvider
      :allProvider="state.provider"
      :key="state.keyProvidersModal"
      v-if="state.provider"
      data-testid="ContentComponent-ModalProvider"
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
