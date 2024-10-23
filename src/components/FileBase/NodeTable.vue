<template>
  <div class="node-table">
    <YScroll
      :style="{
        height: '60vh',
        'align-content': checkIsArrayExist(state.infoAccessories)
          ? 'inital'
          : 'center'
      }"
      class="node-table__scroll"
    >
      <div class="node-table__accessory">
        <template v-if="checkIsArrayExist(state.infoAccessories)">
          <h3>Принадлежность</h3>
          <template
            v-for="accessory of state.infoAccessories"
            :key="accessory.name"
          >
            <details class="details-yui-kit" v-if="accessory.entries?.length">
              <summary class="details-yui-kit__summary">
                {{ accessory.name }} ({{ accessory.entries?.length }})
                <YIcon name="chevron-up" class="chevron-up" stroke-width="2" />
                <YIcon
                  name="chevron-down"
                  class="chevron-down"
                  stroke-width="2"
                />
              </summary>
              <div class="node-table__tables">
                <div class="table-yui-kit__border">
                  <table class="table-yui-kit">
                    <thead>
                      <tr class="table-yui-kit__tr">
                        <th class="table-yui-kit__th table-yui-kit__th-number">
                          №
                        </th>
                        <template
                          v-for="column of accessory.tableColumns"
                          :key="column.title"
                        >
                          <th
                            v-if="column.title !== '№'"
                            class="table-yui-kit__th"
                          >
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
            </details>
          </template>
        </template>
        <div v-else class="node-table__no-accessory">
          <span>Принадлежности нет</span>
        </div>
      </div>
    </YScroll>
    <div class="node-table__btns" v-if="flags.saveToExcel">
      <YButton type="outline" size="small">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="upload-cloud" />
        </template>
        Сохранить в виде отчета EXEL
      </YButton>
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
import { eSelectSpan } from '@/utils/methods';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import EquipmentModal from '@/components/Equipment/ModalInformation';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { reactive } from 'vue';
import { dateToFormat } from '@/utils';
import { INodeTableProps } from '@/components/FileBase/interfaces/interfaces';
import { useAccessories } from '@/components/FileBase/info-accessories';
import { useFeatureFlags } from '@/extensions/use-feature-flags';

const props = withDefaults(defineProps<INodeTableProps>(), {});

const flags = useFeatureFlags();

const state = reactive({
  tr: null,

  detalModalKey: random(1, 999),
  parametrs_detal: null,

  eqModalKey: random(1, 999),
  eq_modal_id: null,

  keyProvidersModal: random(10, 999),
  provider: null,
  infoAccessories: useAccessories({
    entries: props,
    functions: {
      detals: (e, detal) => setDetals(detal, e),
      tr: e => setTr(e),
      equipments: (e, equipment) => setEq(equipment, e),
      providers: (e, provider) => setProvider(provider, e)
    }
  })
});

const checkIsArrayExist = (arr: any[]): boolean =>
  arr.map(el => el.entries?.length).reduce((acc, a) => acc + a, 0) > 0;

const setTr = e => {
  state.tr = eSelectSpan(state.tr, e, 'active');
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
.node-table {
  display: grid;
  height: 620px;
  & > div:first-child {
    border-radius: 5px;
    background: white;
  }
  & .node-table__btns {
    margin-top: 0.625rem;
    justify-self: end;
  }
  & .node-table__scroll {
    border-radius: 5px;
  }
}

.node-table__tables {
  width: 94.5%;
  overflow: hidden;
  max-height: 250px;
  margin: 15px;
  height: auto;
  margin-top: 20px;
  margin-bottom: 0;
  & th {
    width: 40em;
  }
  & .table-yui-kit__th-number {
    width: 15%;
  }
}

.table-yui-kit__td-left {
  text-align: left;
}

table.table-yui-kit {
  background: white;
  margin-bottom: 0;
  border: none;
  table-layout: fixed;
  font-size: 14px;
}

div.table-yui-kit__border {
  margin-bottom: 0;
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
  height: 40px;
}

.node-table__accessory {
  display: flex;
  flex-direction: column;
  width: 34.2vw;
  padding: 0 20px 20px;
  border-radius: 5px;
  overflow: auto;
  & h3 {
    align-self: center;
    margin-top: 15px;
    font-size: 20px;
    margin-bottom: 15px;
  }
}

.node-table__no-accessory {
  align-self: center;
}

summary.details-yui-kit__summary {
  padding: 18px 15px;
  list-style: none;
  background: #f9fbff;
  border-radius: 5px;
  margin-bottom: 0.625rem;
  color: #6498ec;
  &:hover {
    cursor: pointer;
    background: #f4f8ff;
  }
  display: grid;
  justify-content: center;
  grid-template-columns: 1fr 0.1fr;
  & svg.chevron-up {
    pointer-events: none;
    display: none;
  }
  & svg.chevron-down {
    pointer-events: none;
    justify-self: end;
  }
}

details.details-yui-kit[open] {
  background: #f9fbff;
  border-radius: 5px;
  padding-bottom: 15px;
  & summary.details-yui-kit__summary {
    & svg.chevron-up {
      display: block;
      justify-self: end;
    }
    & svg.chevron-down {
      display: none;
    }
  }
}

summary::-webkit-details-marker {
  display: none;
}

button.button-yui-kit {
  font-size: 14px;
  padding: 11.5px 13px;
  gap: 10px;
}
</style>
