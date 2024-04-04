<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="3" style="font-size: 12px">
        Кол-во: {{ allProduct.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="3" scope="col">Изделие</th>
      </tr>
      <tr>
        <th>Заводской номер</th>
        <th>Артикул</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="3">
          <Search
            :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="prod in allProduct"
      :key="prod"
      class="td-row"
      @click="e => setObject(prod, e.target.parentElement)"
    >
      <td>{{ prod.fabricNumber }}</td>
      <td>{{ prod.articl }}</td>
      <td>{{ prod.name }}</td>
    </tr>
  </table>

  <ProductModalInfo
    :id="parametrs_product"
    :key="productModalKey"
    v-if="parametrs_product"
  />
</template>
<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations } from 'vuex';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';

export default {
  data() {
    return {
      selected: null,
      tr: null,

      parametrs_product: null,
      productModalKey: null
    };
  },
  components: {
    ProductModalInfo
  },
  computed: mapGetters(['allProduct']),
  methods: {
    ...mapMutations(['searchProduct']),
    async setObject(prod, e) {
      this.selected = prod;
      this.tr = eSelectSpan(this.tr, e);

      if (!prod.id) return false;

      this.parametrs_product = prod.id;
      this.productModalKey = random(1, 999);
    },
    keySearch(str) {
      this.searchProduct(String(str));
    }
  }
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
