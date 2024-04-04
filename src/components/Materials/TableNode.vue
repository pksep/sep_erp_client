<template>
  <div :class="border_show ? '' + css : 'right-div-bfp ' + css">
    <h3>{{ title ? title : 'Принадлежность' }}</h3>
    <div :class="border_show ? 'node_item' + css : 'block node_item' + css">
      <h3
        class="link_h3"
        @click="showIzd = !showIzd"
        v-if="izd.products && !no_show_izd"
      >
        Изделие: {{ izd.products.length }}
      </h3>
      <div class="scroll-table table-fbp" v-if="showIzd">
        <table>
          <tr>
            <th>Артикул</th>
            <th>Наименование</th>
            <th v-if="type_izd">Кол-во на 1 x Мин. Потребность</th>
          </tr>
          <tr
            v-for="product in izd.products"
            :key="product"
            :class="product.ban ? 'del_background td-row' : 'td-row'"
            @click="e => setProduct(product, e.target.parentElement)"
          >
            <td>{{ product.articl }}</td>
            <td>{{ product.name }}</td>
            <td class="center" v-if="type_izd">{{ kolvoForOne(product) }}</td>
          </tr>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="showSB = !showSB"
        v-if="(!no_show_cb && izd.cbeds) || izd.cbed"
      >
        Сборочная единица: {{ izd.cbeds ? izd.cbeds.length : izd.cbed.length }}
      </h3>
      <div class="scroll-table table-fbp" v-if="showSB">
        <table>
          <tr class="td-row">
            <th>Артикул</th>
            <th>Наименование</th>
            <th class="center" v-if="type_izd">
              Кол-во на 1 x Мин. Потребность
            </th>
          </tr>
          <tr
            v-for="cbed in izd.cbeds || izd.cbed"
            :key="cbed"
            @click="e => setCbed(cbed, e.target.parentElement)"
            :class="cbed.ban ? 'del_background td-row' : 'td-row'"
          >
            <td>{{ cbed.articl }}</td>
            <td>{{ cbed.name }}</td>
            <td v-if="type_izd">{{ kolvoForOne(cbed) }}</td>
          </tr>
        </table>
      </div>
      <h3
        class="link_h3"
        @click="showDetal = !showDetal"
        v-if="izd.detals && !no_show_det"
      >
        Деталь: {{ izd.detals.length }}
      </h3>
      <div class="scroll-table table-fbp" v-if="showDetal">
        <table>
          <tr class="td-row">
            <th>Артикул</th>
            <th>Наименование</th>
          </tr>
          <tr
            v-for="detal in izd.detals"
            :key="detal"
            :class="detal.ban ? 'del_background td-row' : 'td-row'"
            @click="e => setDetals(detal, e.target.parentElement)"
          >
            <td>{{ detal.articl }}</td>
            <td>{{ detal.name }}</td>
          </tr>
        </table>
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small">Сохранить в виде отчета EXEL</button>
    </div>
    <DetalModal
      :key="detalModalKey"
      :acess="hasRoleAcess('baseMaterial', 'changeEverything')"
      :id="parametrs_detal"
      v-if="parametrs_detal"
    />
    <ModalCbed :id="parametrs_cbed" :key="cbedModalKey" v-if="parametrs_cbed" />
    <ModalProduct
      :id="parametrs_product"
      :key="product_modal_key"
      v-if="parametrs_product"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters } from 'vuex';
import DetalModal from '@/components/BaseDetal/DetalModal';
import CbedModal from '@/components/CbEd/CbedModal';
import ProductModal from '@/components/BaseProduct/ProductModal';

export default {
  props: [
    'izd',
    'border_show',
    'css',
    'no_show_izd',
    'no_show_cb',
    'no_show_det',
    'title',
    'type_izd'
  ],
  data() {
    return {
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
    };
  },
  components: {},
  computed: mapGetters(['hasRoleAcess']),
  beforeCreate() {
    this.$options.components.DetalModal = DetalModal;
    this.$options.components.ModalCbed = CbedModal;
    this.$options.components.ModalProduct = ProductModal;
  },
  methods: {
    setDetals(detal, e) {
      this.setTr(e);
      this.parametrs_detal = detal.id;
      this.detalModalKey = random(1, 999);
    },
    setCbed(cbed, e) {
      this.setTr(e);
      this.cbedModalKey = random(1, 999);
      this.parametrs_cbed = cbed.id;
    },
    setProduct(prod, e) {
      this.setTr(e);
      this.product_modal_key = random(1, 999);
      this.parametrs_product = prod.id;
    },
    setTr(e) {
      this.tr = eSelectSpan(this.tr, e);
    },
    kolvoForOne(izd) {
      try {
        let pars;
        let col;
        if (this.$props.type_izd == 'detal') pars = JSON.parse(izd.listDetal);

        if (!pars) return '-';

        for (const item of pars) {
          if (item.det.id == this.$props.izd.id) col = Number(item.kol);
        }

        return `${col}x${izd.min_remaining}=${col * izd.min_remaining}`;
      } catch (err) {
        console.error('Error pars JSON TableNode.vue');
      }
    }
  }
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
.full {
  width: 98%;
}
</style>
