<template>
  <div class="right-div-bfp">
    <div class="scroll-table node_item">
      <h3>Принадлежность</h3>
      <template v-for="accessory of infoAccessories" :key="accessory.name">
        <details class="details-yui-kit">
          <summary class="details-yui-kit__summary">
            {{ accessory.name }} ({{
              accessory.props?.length || '0'
            }})
            <YIcon name="chevronUp" class="chevron-up" stroke-width="2" />
            <YIcon name="chevronDown" class="chevron-down" stroke-width="2" />
          </summary>
          <div class="scroll-table table-fbp">
            <table class="table-yui-kit" v-if="accessory.props.length != 0">
              <tr class="table-yui-kit__tr">
                <template
                  v-for="column of accessory.tableColumns"
                  :key="column.title"
                >
                  <th class="table-yui-kit__th">{{ column.title }}</th>
                </template>
              </tr>
              <tr
                v-for="product in accessory.props"
                :key="product"
                class="table-yui-kit__tr"
                @click="
                  e =>
                    accessory.hasOwnProperty('clickFn')
                      ? accessory.clickFn(e, product)
                      : null
                "
              >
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
    <div class="btn-control">
      <YButton type="outline" size="small">
        <template v-slot:left-icon>
          <YIcon name="uploadCloud" />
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

const props = withDefaults(defineProps<INodeTableProps>(), {});

const parentElement = e => (e.target as HTMLElement).parentElement;
const infoAccessories = [
  {
    name: 'Изделие',
    props: props.file.products,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ]
  },
  {
    name: 'Сборочная единица',
    props: props.file.cbeds,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ]
  },
  {
    name: 'Деталь',
    props: props.file.detals,
    tableColumns: [
      { title: 'Артикул', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ],
    clickFn: (e, detal) => setDetals(detal, parentElement(e))
  },
  {
    name: 'Материал',
    props: props.file.materials,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Оборудование',
    props: props.file.equipments,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e, equipment) => setEq(equipment, parentElement(e))
  },
  {
    name: 'Поставщикик',
    props: props.file.providers,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e, provider) => setProvider(provider, parentElement(e))
  },
  {
    name: 'Пользователи',
    props: props.file.users,
    tableColumns: [{ title: 'Инициалы', data: 'initial' }],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Инструменты и оснастка',
    props: props.file.instrument,
    tableColumns: [{ title: 'Инициалы', data: 'name' }],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Техника и Инвентарь',
    props: props.file.inventary,
    tableColumns: [{ title: 'Инициалы', data: 'name' }],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Задачи на отгрузку',
    props: props.file.shipments,
    tableColumns: [
      { title: 'Номер отгрузки', data: 'number_order' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Поставки',
    props: props.file.deliveries,
    tableColumns: [
      { title: 'Номер чека', data: 'number_check' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Задачи',
    props: props.file.issues,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Накладная',
    props: props.file.waybills,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: e => setTr(parentElement(e))
  },
  {
    name: 'Покупатели',
    props: props.file.buyers,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: e => setTr(parentElement(e))
  }
];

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
th {
  width: 35em;
}

.node_item {
  display: flex;
  flex-direction: column;
  width: 35em;
  padding: 0 20px;
  background: white;
  height: 775px;
  border-radius: 5px;
  & h3 {
    align-self: center;
  }
}
.table-fbp {
  width: 100%;
  max-height: 250px;
  height: auto;
}

details.details-yui-kit {
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 1rem;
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
  height: inherit;
  border: none;
}
</style>
