<template>
  <section class="accessory" :data-testid="props.dataTestid">
    <h3 :data-testid="`${props.dataTestid}-Title`" class="accessory__headings">
      Принадлежность
    </h3>
    <template
      v-for="(accessory, inx) of state.infoAccessories"
      :key="accessory.name"
    >
      <YAccordion
        v-if="accessory.entries?.length"
        :data-testid="`${props.dataTestid}-Accordion${inx}`"
      >
        <template v-slot:summary>
          {{ accessory.name }} ({{ accessory.entries?.length }})
        </template>
        <div
          class="accessory__tables"
          :data-testid="`${props.dataTestid}-Accordion${inx}-TableWrapper`"
        >
          <div
            class="table-yui-kit__border"
            :data-testid="`${props.dataTestid}-Accordion${inx}-TableBorder`"
          >
            <table
              class="table-yui-kit"
              :data-testid="`${props.dataTestid}-Accordion${inx}-Table`"
            >
              <thead :data-testid="`${props.dataTestid}-Table-Thead`">
                <tr
                  class="table-yui-kit__tr"
                  :data-testid="`${props.dataTestid}-Thead-TableRow`"
                >
                  <th
                    class="table-yui-kit__th table-yui-kit__th-number"
                    :data-testid="`${props.dataTestid}-Thead-Number`"
                  >
                    №
                  </th>
                  <template
                    v-for="(column, inx) of accessory.tableColumns"
                    :key="column.title"
                  >
                    <th
                      v-if="column.title !== '№'"
                      class="table-yui-kit__th"
                      :data-testid="`${props.dataTestid}-Thead-Cell${inx}`"
                    >
                      {{ column.title }}
                    </th>
                  </template>
                </tr>
              </thead>
              <tbody :data-testid="`${props.dataTestid}-Tbody`">
                <tr
                  v-for="(product, index) in accessory.entries"
                  :key="product.id"
                  class="table-yui-kit__tr"
                  :data-testid="`${props.dataTestid}-Tbody-TableRow`"
                  @click="
                    e =>
                      accessory.hasOwnProperty('clickFn')
                        ? accessory.clickFn(e, product)
                        : null
                  "
                >
                  <td
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Number`"
                  >
                    {{ index + 1 }}
                  </td>
                  <template
                    v-for="(column, i) in accessory.tableColumns"
                    :key="column.title"
                  >
                    <td
                      v-if="column.data != 'date_shipments'"
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Cell${index}`"
                    >
                      {{ product[column.data] }}
                      <AlertTriangle
                        v-if="
                          i === accessory.tableColumns.length - 1 &&
                          product?.attention
                        "
                        :text="product?.description"
                      />

                      <DiscontinuedIcon
                        v-if="
                          i === accessory.tableColumns.length - 1 &&
                          product.discontinued
                        "
                      />
                    </td>
                    <td
                      v-else
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Cell${index}`"
                    >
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
    :data-testid="`${props.dataTestid}-ModalDetal`"
  />
  <ModalEquipment
    :open="Boolean(state.parametrs.eq)"
    :id="state.parametrs.eq"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    @unmount="state.parametrs.eq = null"
  />
  <ModalCompany
    :id="state.parametrs.provider?.id"
    @close="state.parametrs.provider = null"
    :open="state.parametrs.provider"
    :data-testid="`${props.dataTestid}-ModalProvider`"
  />
  <ModalCbed
    :id="state.parametrs.cbed"
    @unmount="state.parametrs.cbed = null"
    v-if="state.parametrs.cbed"
    :data-testid="`${props.dataTestid}-ModalCbed`"
  />
  <ModalProduct
    :id="state.parametrs.product"
    @unmount="state.parametrs.product = null"
    v-if="state.parametrs.product"
    :data-testid="`${props.dataTestid}-ModalProduct`"
  />
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { random } from 'lodash';
import {
  dateToFormat,
  eSelectSpan,
  type ModelCompany
} from '@sep-erp-server/zod-shared';
import { useAccessories } from '@/extensions/items/use-info-accessories';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalEquipment from '@/components/Equipment/ModalInformation';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import type { IAccessoryProps } from './interface/interface';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { useSpecificationStore } from '@/stores/specification';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const specificationStore = useSpecificationStore();

const props = withDefaults(defineProps<IAccessoryProps>(), {
  dataTestid: 'Accessory'
});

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

const setProvider = (e: Event, company: ModelCompany) => {
  setTr(e);
  state.parametrs.provider = company;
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

onMounted(async () => {
  const cbedIds = state.infoAccessories[1]?.entries?.map(item => item.id) || [];
  const detalIds =
    state.infoAccessories[2]?.entries?.map(item => item.id) || [];
  if (cbedIds.length || detalIds.length) {
    const attributes = await specificationStore.getAttributesFromIds({
      cbedIds,
      detalIds,
      attributes: [
        'id',
        'discontinued',
        'name',
        'attention',
        'description',
        'designation'
      ]
    });

    if (cbedIds.length) {
      state.infoAccessories[1].entries = attributes.cbeds.slice(0);
    }

    if (detalIds.length) {
      state.infoAccessories[2].entries = attributes.detals.slice(0);
    }
  }
});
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
    width: 200em;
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
    background-color: var(--blue21) !important;
    --background: var(--blue21) !important;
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
