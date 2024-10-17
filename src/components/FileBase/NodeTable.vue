<template>
  <div class="right-div-bfp">
    <h3>Принадлежность</h3>
    <div class="block scroll-table node_item">
      <h3 class="link_h3" @click="state.showIzd = !state.showIzd">
        Изделие {{ props.file.products ? props.file.products.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showIzd">
        <table>
          <thead>
            <tr>
              <th>Обозначение</th>
              <th>Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="product in props.file.products"
              :key="product"
              class="td-row"
            >
              <td>{{ product.designation }}</td>
              <td>{{ product.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showSB = !state.showSB">
        Сборочная единица {{ props.file.cbeds ? props.file.cbeds.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showSB">
        <table>
          <thead>
            <tr class="td-row">
              <th>Обозначение</th>
              <th>Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cbed in props.file.cbeds" :key="cbed" class="td-row">
              <td>{{ cbed.designation }}</td>
              <td>{{ cbed.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showDetal = !state.showDetal">
        Деталь {{ props.file.detals ? props.file.detals.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showDetal">
        <table>
          <thead>
            <tr class="td-row">
              <th>Артикул</th>
              <th>Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="detal in props.file.detals"
              :key="detal"
              class="td-row"
              @click="
                e => setDetals(detal, (e.target as HTMLElement).parentElement)
              "
            >
              <td>{{ detal.designation }}</td>
              <td>{{ detal.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="link_h3" @click="state.showMat = !state.showMat">
        Материал {{ props.file.materials ? props.file.materials.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showMat">
        <table>
          <thead>
            <tr class="td-row">
              <th>Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="material in props.file.materials"
              :key="material"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ material.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="link_h3" @click="state.showEQ = !state.showEQ">
        Оборудование
        {{ props.file.equipments ? props.file.equipments.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showEQ">
        <table>
          <thead>
            <tr class="td-row">
              <th>Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="equipment in props.file.equipments"
              :key="equipment"
              class="td-row"
              @click="
                e => setEq(equipment, (e.target as HTMLElement).parentElement)
              "
            >
              <td>{{ equipment.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="link_h3" @click="state.showProvider = !state.showProvider">
        Поставищики
        {{ props.file.providers ? props.file.providers.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showProvider">
        <table>
          <thead>
            <tr class="td-row">
              <th>Наименование</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="provider in props.file.providers"
              :key="provider"
              class="td-row"
              @click="
                e =>
                  setProvider(provider, (e.target as HTMLElement).parentElement)
              "
            >
              <td>{{ provider.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="link_h3" @click="state.showUsers = !state.showUsers">
        Пользователи {{ props.file.users ? props.file.users.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showUsers">
        <table>
          <thead>
            <tr class="td-row">
              <th>Инициалы</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="user in props.file.users"
              :key="user"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ user.initial }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="link_h3" @click="state.showInstrument = !state.showInstrument">
        Инструмент и оснатка
        {{ props.file.instrument ? props.file.instrument.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showInstrument">
        <table>
          <thead>
            <tr class="td-row">
              <th>Инициалы</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="instr in props.file.instrument"
              :key="instr"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ instr.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="link_h3" @click="state.showInventary = !state.showInventary">
        Техника и Инвентарь
        {{ props.file.inventary ? props.file.inventary.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showInventary">
        <table>
          <thead>
            <tr class="td-row">
              <th>Инициалы</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="inv in props.file.inventary"
              :key="inv"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ inv.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showShipments = !state.showShipments">
        Задачи на отгрузку
        {{ props.file.shipments ? props.file.shipments.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showShipments">
        <table>
          <thead>
            <tr class="td-row">
              <th>Номер заказа</th>
              <th>Дата отгрузки</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="shipment in props.file.shipments"
              :key="shipment"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ shipment.number_order }}</td>
              <td>{{ dateToFormat(shipment.date_shipments) }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showDelivery = !state.showDelivery">
        Поставки {{ props.file.deliveries ? props.file.deliveries.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showDelivery">
        <table>
          <thead>
            <tr class="td-row">
              <th>Номер чека</th>
              <th>Дата отгрузки</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(delivery, inx) in props.file.deliveries"
              :key="inx"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ delivery.number_check }}</td>
              <td>{{ delivery.date_shipments }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showIssues = !state.showIssues">
        Задачи {{ props.file.issues ? props.file.issues.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showDelivery">
        <table>
          <thead>
            <tr class="td-row">
              <th>Названия</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="issue in props.file.issues"
              :key="issue"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ issue.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showWaybill = !state.showWaybill">
        Накладная {{ props.file.waybills ? props.file.waybills.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showWaybill">
        <table>
          <thead>
            <tr class="td-row">
              <th>Названия</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="waybill in props.file.waybills"
              :key="waybill"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ waybill.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="link_h3" @click="state.showBuyers = !state.showBuyers">
        Покупатели {{ props.file.buyers ? props.file.buyers.length : '' }}
      </h3>
      <div class="scroll-table table-fbp" v-if="state.showBuyers">
        <table>
          <thead>
            <tr class="td-row">
              <th>Названия</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="buyer in props.file.buyers"
              :key="buyer"
              class="td-row"
              @click="e => setTr((e.target as HTMLElement).parentElement)"
            >
              <td>{{ buyer.name }}</td>
            </tr>
            <tr class="td-row">
              <td>...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small">Сохранить в виде отчета EXEL</button>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
      v-if="state.parametrs_detal"
    />
    <EquipmentModal
      :key="state.eqModalKey"
      v-if="state.eq_modal_id"
      :id="state.eq_modal_id"
    />
    <ModalProvider
      :allProvider="state.provider"
      :key="state.keyProvidersModal"
      v-if="state.provider"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import EquipmentModal from '@/components/Equipment/ModalInformation';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { reactive } from 'vue';
import { dateToFormat } from '@/utils';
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
