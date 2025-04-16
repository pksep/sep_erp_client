<template>
  <section class="accessory">
    <h3 class="accessory__headings">Принадлежность</h3>
    <template v-for="accessory of state.infoAccessories" :key="accessory.name">
      <YAccordion v-if="accessory.entries?.length">
        <template v-slot:summary>
          {{ accessory.name }} ({{ accessory.entries?.length }})
        </template>
        <div class="accessory__tables">
          <div class="table-yui-kit__border">
            <table class="table-yui-kit">
              <thead>
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th table-yui-kit__th-number">№</th>
                  <template
                    v-for="column of accessory.tableColumns"
                    :key="column.title"
                  >
                    <th v-if="column.title !== '№'" class="table-yui-kit__th">
                      {{ column.title }}
                    </th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(product, index) in accessory.entries"
                  :key="product.id"
                  class="table-yui-kit__tr"
                  @click="
                    e =>
                      accessory.hasOwnProperty('clickFn')
                        ? accessory.clickFn(e, product)
                        : null
                  "
                >
                  <td class="table-yui-kit__td">
                    {{ index + 1 }}
                  </td>
                  <template
                    v-for="column of accessory.tableColumns"
                    :key="column.title"
                  >
                    <td
                      v-if="column.data != 'date_shipments'"
                      class="table-yui-kit__td"
                    >
                      {{ product[column.data] }}
                    </td>
                    <td v-else class="table-yui-kit__td">
                      {{ dateToFormat(product[column.data]) }}
                    </td>
                  </template>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </YAccordion>
    </template>
  </section>
  <ModalDetal
    v-if="state.parametrs.detal"
    :id="state.parametrs.detal"
    @unmount="state.parametrs.detal = null"
  />
  <ModalEquipment
    v-if="state.parametrs.eq"
    @unmount="state.parametrs.eq = null"
    :id="state.parametrs.eq"
  />
  <ModalListCompany
    :default-companies="state.parametrs.provider"
    @unmount="state.parametrs.provider = null"
    v-if="state.parametrs.provider"
  />
  <ModalCbed
    :id="state.parametrs.cbed"
    @unmount="state.parametrs.cbed = null"
    v-if="state.parametrs.cbed"
  />
  <ModalProduct
    :id="state.parametrs.product"
    @unmount="state.parametrs.product = null"
    v-if="state.parametrs.product"
  />
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { random } from 'lodash';
import {
  dateToFormat,
  eSelectSpan,
  type ModelCompany
} from '@sep-erp-server/zod-shared';
import { useAccessories } from '@/extensions/items/use-info-accessories';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalEquipment from '@/components/Equipment/ModalInformation';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import type { IAccessoryProps } from './interface/interface';

const props = withDefaults(defineProps<IAccessoryProps>(), {});

const state = reactive({
  tr: null,
  modalKey: {
    eq: random(1, 999),
    product: random(1, 999),
    detal: random(1, 999),
    cbed: random(1, 999),
    provider: random(1, 999)
  },
  parametrs: {
    detal: null,
    product: null,
    cbed: null,
    eq: null,
    provider: null
  },
  infoAccessories: useAccessories({
    entries: props.items,
    functions: {
      products: (e, product) => setProducts(product, e),
      cbeds: (e, cbed) => setCbeds(cbed, e),
      equipments: (e, equipment) => setEq(equipment, e),
      providers: (e, provider) => setProvider(e, provider),
      detals: (e, detal) => setDetals(detal, e),
      tr: e => setTr(e)
    }
  })
});

const setTr = e => {
  state.tr = eSelectSpan(state.tr, e, 'active');
};

const setDetals = (detal, e) => {
  setTr(e);
  state.parametrs.detal = detal.id;
  state.modalKey.detal = random(1, 999);
};

const setEq = (eq, e) => {
  setTr(e);
  state.parametrs.eq = eq.id;
  state.modalKey.eq = random(1, 999);
};

const setProvider = (e: Event, company: ModelCompany[]) => {
  setTr(e);
  state.parametrs.provider = [company];
  state.modalKey.provider = random(1, 999);
};

const setProducts = (product, e) => {
  setTr(e);
  state.parametrs.product = product.id;
  state.modalKey.product = random(1, 999);
};

const setCbeds = (cbed, e) => {
  setTr(e);
  state.parametrs.cbed = cbed.id;
  state.modalKey.cbed = random(1, 999);
};

watch(
  () => props.items,
  value => {
    state.infoAccessories = useAccessories({
      entries: value,
      functions: {
        products: (e, product) => setProducts(product, e),
        cbeds: (e, cbed) => setCbeds(cbed, e),
        equipments: (e, equipment) => setEq(equipment, e),
        providers: (e, provider) => setProvider(provider, e),
        detals: (e, detal) => setDetals(detal, e),
        tr: e => setTr(e)
      }
    });
  },
  { deep: true }
);
</script>

<style scoped>
.accessory {
  display: grid;
  gap: 10px;
}

.accessory__tables {
  overflow: hidden;
  height: auto;
  margin-top: 5px;
  margin-left: 0;
  margin-bottom: 0;
  & th {
    width: 40em;
  }
  & .table-yui-kit__th-number {
    width: 15%;
  }
}

.accessory__headings {
  font-size: 20px;
  margin-top: 0px;
  margin-bottom: 5px;
}

table.table-yui-kit {
  --background: white;
  margin: 0;
  border: none;
  table-layout: fixed;
  font-size: 14px;
}

div.table-yui-kit__border {
  margin-bottom: 0;
  margin-left: 15px;
  margin-right: 15px;
}

td.table-yui-kit__td:not(:first-child) {
  text-align: left;
}

table.table-yui-kit tr.table-yui-kit__tr {
  &:hover,
  &.active {
    cursor: pointer;
    color: black;
    background-color: #eaf2ff !important;
  }
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  &:hover,
  &.active {
    background-color: white !important;
  }
}

table.table-yui-kit td.table-yui-kit__td {
  color: black;
}

table.table-yui-kit th.table-yui-kit__th {
  color: black;
  font-size: 14px;
  padding: 11px 8px;
}

.table-yui-kit__td-left {
  text-align: left;
}

button.button-yui-kit {
  font-size: 14px;
  padding: 11.5px 13px;
  gap: 10px;
}
</style>
