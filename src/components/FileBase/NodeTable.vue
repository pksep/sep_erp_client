<template>
  <div class="right-div-bfp">
    <custom-scrollbar
      :thumbwidth="4"
    >
      <div class="scroll-table accessory-yui">
        <h3>Принадлежность</h3>
        <template v-for="accessory of infoAccessories" :key="accessory.name">
          <details class="details-yui-kit">
            <summary class="details-yui-kit__summary">
              {{ accessory.name }} ({{ accessory.props?.length || '0' }})
              <YIcon name="chevronUp" class="chevron-up" stroke-width="2" />
              <YIcon name="chevronDown" class="chevron-down" stroke-width="2" />
            </summary>
            <div class="scroll-table table-fbp">
              <table class="table-yui-kit" v-if="accessory.props.length != 0">
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th">№</th>
                  <template
                    v-for="column of accessory.tableColumns"
                    :key="column.title"
                  >
                    <th v-if="column.title !== '№'" class="table-yui-kit__th">{{ column.title }}</th>
                  </template>
                </tr>
                <tr
                  v-for="(product,index) in accessory.props"
                  :key="product.id"
                  class="table-yui-kit__tr"
                  @click="
                    e =>
                      accessory.hasOwnProperty('clickFn')
                        ? accessory.clickFn(e, product)
                        : null
                  "
                >
                    <td
                      class="table-yui-kit__td"
                    >
                        {{ index+1 }}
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
              </table>
            </div>
          </details>
        </template>
      </div>
    </custom-scrollbar>
    <div class="btn-control">
      <YButton type="outline" size="small">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="uploadCloud" />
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
import { accessories } from '@/components/FileBase/info-accessories.ts';

const props = withDefaults(defineProps<INodeTableProps>(), {});

const infoAccessories = accessories({
  props: props,
  functions: {
    detals: (e, detal) => setDetals(detal, e),
    tr: e => setTr(e),
    equipments: (e, equipment) => setEq(equipment, e),
    providers: (e, provider) => setProvider(provider, e)
  }
});

const state = reactive({
  tr: null,

  detalModalKey: random(1, 999),
  parametrs_detal: null,

  eqModalKey: random(1, 999),
  eq_modal_id: null,

  keyProvidersModal: random(10, 999),
  provider: null
});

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
:global(div.accessory-yui::-webkit-scrollbar) {
  display: none; /* Скрывает скроллбар в Chrome, Safari и Opera */
}

:global(div.accessory-yui) {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* Internet Explorer 10+ */
}

.scrollbar__wrapper {
  width: 35.5em;
}
.scrollbar__thumbPlaceholder--vertical {
  width: 6px;
  background-color: #ecf3ff;
  border-radius: 5px !important;
}
.scrollbar__thumb {
  background-color: #ecf3ff !important;
  border-radius: 5px !important;
}

th {
  width: 35em;
}

.table-fbp {
  width: 100%;
  max-height: 250px;
  height: auto;
}

table.table-yui-kit tr.table-yui-kit__tr {
  color: black;
  &:hover,
  &.active {
    cursor: pointer;
    background-color: #eaf2ff !important;
  }
}

.accessory-yui {
  display: flex;
  flex-direction: column;
  width: 35em;
  padding: 0 20px;
  background: white;
  height: 47.55em;
  border-radius: 5px;
  & h3 {
    align-self: center;
    margin-top: 15px;
    margin-bottom: 25px;
  }
}

details.details-yui-kit {
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 0.63rem;
  color: #6498ec;
  background: #f9fbff;
  &:hover {
    background: #f4f8ff;
  }
}
table.table-yui-kit {
  background: white;
}

table.table-yui-kit th.table-yui-kit__th {
  color: black;
}

summary.details-yui-kit__summary {
  list-style: none;
  display: grid;
  justify-content: center;
  grid-template-columns: 1fr 0.1fr;
  svg.chevron-up {
    pointer-events: none;
    display: none;
  }
  svg.chevron-down {
    pointer-events: none;
    justify-self: end;
  }
}

details.details-yui-kit[open] summary.details-yui-kit__summary {
  border-bottom: 1px solid #d6e4ff;
  svg.chevron-up {
    display: block;
    justify-self: end;
  }
  svg.chevron-down {
    display: none;
  }
}

summary::-webkit-details-marker {
  display: none;
}

.button-yui-kit {
  margin-top: 1rem;
  height: 40px;
  border: none;
}
</style>
