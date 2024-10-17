<template>
  <div class="main">
    <div class="left">
      <h3>Расход со склада</h3>
      <div>
        <div class="block header_block">
          <DatePicterRange
            @unmount="changeDatePicterRange"
            v-if="!state.loader"
          />
        </div>
      </div>

      <div>
        <div class="scroll-table">
          <table>
            <tbody class="fixed_table_10">
              <tr>
                <th colspan="3">Накладные</th>
                <th colspan="5">Информация о заказе</th>
              </tr>
              <tr>
                <th>№</th>
                <th>Дата</th>
                <th>Основание</th>

                <th>№ Заказа</th>
                <th>Комплектация</th>
                <th>Дата</th>
                <th>Изделие</th>
                <th>Заказчик</th>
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
            <tbody
              v-for="(complit, idx) of state.getShComplits"
              :key="complit.id"
            >
              <tr
                class="td-row"
                @click="
                  e =>
                    selectComplit(
                      complit,
                      (e.target as HTMLElement).parentElement
                    )
                "
              >
                <td :rowspan="complit.shipments.length + 1 || 1" class="center">
                  {{ idx + 1 }}
                </td>
                <td :rowspan="complit.shipments.length + 1 || 1" class="center">
                  {{
                    new Date(complit.createdAt)
                      .toLocaleString('ru-RU')
                      .split(',')[0]
                  }}
                </td>
                <td :rowspan="complit.shipments.length + 1 || 1" class="center">
                  {{ complit.number_complit }}
                </td>
              </tr>
              <tr
                v-for="sh of complit.shipments"
                :key="sh.id"
                class="td-row"
                @click="openSh(sh)"
              >
                <td>{{ sh.number_order }}</td>
                <td class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    @click.stop="openComplect(sh)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <td>{{ dateToFormat(sh.date_order) }}</td>
                <td>{{ sh.product?.name || '-' }}</td>
                <td>{{ sh.buyer?.name || 'Склад' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="btn-control">
          <button class="btn-small">Печать</button>
        </div>
      </div>
    </div>
  </div>
  <ModalKomplectCon
    v-if="state.komplectIs"
    :key="state.komplectKey"
    :sh="state.selectSh"
  />
  <ModalShComlitUpdate
    v-if="state.selected_complit"
    :key="state.shipment_key"
    :complit="state.selected_complit"
    @unmount="unmount_complit_modal"
  />
  <ModalShipments
    v-if="state.key_modal_shipments && state.selectSh.id"
    :key="state.key_modal_shipments"
    :id_shipments="state.selectSh.id"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalKomplectCon from '@/components/Sclad/ConsumptionSclad/ModalKomplectCon';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate';
import { computed, onMounted, reactive } from 'vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import { dateToFormat } from '@/utils/';
import { useShipmentStore } from '@/stores/shipments';

const shipmentsStore = useShipmentStore();

const state = reactive({
  span: null,
  instansLet: 0,

  tr: null,

  komplectIs: false,
  komplectKey: random(1, 999),
  loader: false,

  selectSh: null,
  key_modal_shipments: null,

  selected_complit: null,
  shipment_key: random(1, 999),
  getShComplits: computed(() => shipmentsStore.getShComplits)
});

const unmount_complit_modal = async () => {
  state.loader = true;
  await shipmentsStore.fetchShComplit();
  state.loader = false;
};

const changeDatePicterRange = val => {
  shipmentsStore.filterShComplitData(val);
};

const keySearch = src => {
  shipmentsStore.shComplitSearch(src);
};

const selectComplit = (complit, e) => {
  state.selected_complit = complit;
  state.shipment_key = random(1, 999);
  state.tr = eSelectSpan(state.tr, e);
};

const openSh = sh => {
  state.selectSh = sh;
  state.key_modal_shipments = random(1, 999);
};

const openComplect = sh => {
  state.selectSh = sh;
  state.komplectIs = true;
  state.komplectKey = random(1, 999);
};

onMounted(async () => {
  state.loader = true;
  await shipmentsStore.fetchShComplit();
  state.loader = false;
});
</script>

<style scoped>
.scroll-table {
  height: 600px;
  width: 100%;
}
.left {
  width: 1200px;
}
.main {
  display: flex;
  width: 2000px;
}
.main > div {
  margin: 5px;
}
.right {
  width: 700px;
  overflow: scroll;
  height: max-content;
  padding-bottom: 100px;
}
table {
  width: 100%;
}
.span_td {
  display: flex;
  flex-direction: column;
}
</style>
