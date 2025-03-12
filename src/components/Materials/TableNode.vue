<template>
  <div
    :class="props.border_show ? '' + props.css : 'right-div-bfp ' + props.css"
    :data-testid="props.dataTestid"
  >
    <h3 data-testid="TableNode-title">
      {{ props.title ? props.title : 'Принадлежность' }}
    </h3>
    <div
      :class="
        props.border_show
          ? 'node_item' + props.css
          : 'block node_item' + props.css
      "
      data-testid="TableNode-NodeItem"
    >
      <h3
        class="link_h3"
        @click="state.showIzd = !state.showIzd"
        v-if="props.izd.products && !props.no_show_izd"
        data-testid="TableNode-ShowIzd"
      >
        Изделие: {{ props.izd.products.length }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showIzd"
        data-testid="TableNode-IzdTableContainer"
      >
        <table data-testid="TableNode-izdTable">
          <thead data-testid="TableNode-izdTableHead">
            <tr data-testid="TableNode-izdTableHeadRow">
              <th data-testid="TableNode-izdTableHeadDesignation">
                Обозначение
              </th>
              <th data-testid="TableNode-izdTableHeadName">Наименование</th>
              <th
                v-if="props.type_izd"
                data-testid="TableNode-izdTableHeadQuantity"
              >
                Кол-во на 1 x Мин. Потребность
              </th>
            </tr>
          </thead>
          <tbody data-testid="TableNode-izdTableBody">
            <tr
              v-for="product in props.izd.products"
              :key="product"
              :class="product.ban ? 'del_background td-row' : 'td-row'"
              @click="
                e =>
                  setProduct(product, (e.target as HTMLElement).parentElement)
              "
              data-testid="TableNode-izdTableRow"
            >
              <td data-testid="TableNode-izdTableDesignation">
                {{ product?.designation || product?.articl }}
              </td>
              <td data-testid="TableNode-izdTableName">{{ product.name }}</td>
              <td
                class="center"
                v-if="props.type_izd"
                data-testid="TableNode-izdTableQuantity"
              >
                {{ kolvoForOne(product) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showSB = !state.showSB"
        v-if="(!props.no_show_cb && props.izd.cbeds) || props.izd.cbed"
        data-testid="TableNode-showSB"
      >
        Сборочная единица:
        {{ props.izd.cbeds ? props.izd.cbeds.length : props.izd.cbed.length }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showSB"
        data-testid="TableNode-sbTableContainer"
      >
        <table data-testid="TableNode-sbTable">
          <thead data-testid="TableNode-sbTableHead">
            <tr class="td-row" data-testid="TableNode-sbTableHeadRow">
              <th data-testid="TableNode-sbTableHeadDesignation">
                Обозначение
              </th>
              <th data-testid="TableNode-sbTableHeadName">Наименование</th>
              <th
                class="center"
                v-if="props.type_izd"
                data-testid="TableNode-sbTableHeadQuantity"
              >
                Кол-во на 1 x Мин. Потребность
              </th>
            </tr>
          </thead>
          <tbody data-testid="TableNode-sbTableBody">
            <tr
              v-for="cbed in props.izd.cbeds || props.izd.cbed"
              :key="cbed"
              @click="
                e => setCbed(cbed, (e.target as HTMLElement).parentElement)
              "
              :class="cbed.ban ? 'del_background td-row' : 'td-row'"
              data-testid="TableNode-sbTableRow"
            >
              <td data-testid="TableNode-sbTableDesignation">
                {{ cbed.articl || cbed.designation }}
              </td>
              <td data-testid="TableNode-sbTableName">{{ cbed.name }}</td>
              <td v-if="props.type_izd" data-testid="TableNode-sbTableQuantity">
                {{ kolvoForOne(cbed) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="state.showDetal = !state.showDetal"
        v-if="izd.detals && !no_show_det"
        data-testid="TableNode-showDetal"
      >
        Деталь: {{ props.izd.detals.length }}
      </h3>
      <div
        class="scroll-table table-fbp"
        v-if="state.showDetal"
        data-testid="TableNode-detalTableContainer"
      >
        <table data-testid="TableNode-detalTable">
          <thead data-testid="TableNode-detalTableHead">
            <tr class="td-row" data-testid="TableNode-detalTableHeadRow">
              <th data-testid="TableNode-detalTableHeadDesignation">
                Обозначение
              </th>
              <th data-testid="TableNode-detalTableHeadName">Наименование</th>
            </tr>
          </thead>
          <tbody data-testid="TableNode-detalTableBody">
            <tr
              v-for="detal in props.izd.detals"
              :key="detal"
              :class="detal.ban ? 'del_background td-row' : 'td-row'"
              @click="
                e => setDetals(detal, (e.target as HTMLElement).parentElement)
              "
              data-testid="TableNode-detalTableRow"
            >
              <td data-testid="TableNode-detalTableDesignation">
                {{ detal.designation }}
              </td>
              <td data-testid="TableNode-detalTableName">{{ detal.name }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="btn-control" data-testid="TableNode-btnControl">
      <button class="btn-small" data-testid="TableNode-saveButton">
        Сохранить в виде отчета EXCEL
      </button>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      :id="state.parametrs_detal"
      v-if="state.parametrs_detal"
      :data-testid="`TableNode-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`TableNode-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.product_modal_key"
      v-if="state.parametrs_product"
      :data-testid="`TableNode-ModalProduct${state.parametrs_product}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';
import { defineAsyncComponent } from 'vue';
import { ITableNodeProps } from '@/components/Materials/interfaces/interfaces';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct')
);

const props = withDefaults(defineProps<ITableNodeProps>(), {
  no_show_cb: '',
  no_show_det: '',
  no_show_izd: '',
  border_show: false
});

const state = reactive({
  showIzd: false,
  showSB: false,
  showDetal: false,
  tr: null,
  detalModalKey: random(1, 999),
  parametrs_detal: null,
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_product: null,
  product_modal_key: random(1, 999)
});

const setTr = e => {
  state.tr = eSelectSpan(state.tr, e);
};

const setDetals = (detal, e) => {
  setTr(e);
  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const setCbed = (cbed, e) => {
  setTr(e);
  state.cbedModalKey = random(1, 999);
  state.parametrs_cbed = cbed.id;
};

const setProduct = (product, e) => {
  setTr(e);
  state.product_modal_key = random(1, 999);
  state.parametrs_product = product.id;
};

const kolvoForOne = izd => {
  try {
    let pars;
    let col;
    if (props.type_izd == 'detal') pars = izd.listDetal;

    if (!pars) return '-';

    for (const item of pars) {
      if (item.id == props.izd.id) col = Number(item.quantity);
    }

    return `${col}x${izd.min_remaining}=${col * izd.min_remaining}`;
  } catch (err) {
    console.error('Error pars JSON TableNode.vue');
  }
};
</script>
<style scoped>
.right-div-bfp {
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
.full {
  width: 98%;
}
</style>
