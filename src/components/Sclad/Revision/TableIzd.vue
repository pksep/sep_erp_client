<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="5" style="font-size: 12px">
        Кол-во: {{ allProduct.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="3" scope="col">Изделие</th>
        <th colspan="2" scope="col">Количество</th>
      </tr>
      <tr>
        <th>Заводской номер</th>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Текущее</th>
        <th>Фактическое</th>
      </tr>
      <tr>
        <td colspan="5">
          <Search
            :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr v-for="prod in allProduct" :key="prod" class="td-row">
      <td @dblclick="e => setObject(prod, e.target.parentElement)">
        {{ prod.fabricNumber }}
      </td>
      <td @dblclick="e => setObject(prod, e.target.parentElement)">
        {{ prod.articl }}
      </td>
      <td @dblclick="e => setObject(prod, e.target.parentElement)">
        {{ prod.name }}
      </td>
      <td class="center">{{ prod?.update_kolvo || prod.product_kolvo }}</td>
      <td class="center">
        <div
          class="edit_pen"
          :contenteditable="true"
          @keyup.enter="e => updateKolvo(prod, e)"
        >
          {{ prod?.product_kolvo || 0 }}
        </div>
      </td>
    </tr>
  </table>

  <ProductModalInfo
    :id="parametrs_product"
    :key="productModalKey"
    v-if="parametrs_product"
  />
  <PromptMiniModal
    v-if="keyPromptModal"
    :key="keyPromptModal"
    :text="'Изменить количество на: ' + update_kolvo + ' ?'"
    @unmount="unmount_prompt"
  />
</template>
<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations } from 'vuex';
import MixRevision from '@/mixins/revision_table';
import PromptMiniModal from '@/UI/PromptMiniModal';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';

export default {
  data() {
    return {
      tr: null,

      parametrs_product: null,
      productModalKey: null
    };
  },
  components: {
    ProductModalInfo,
    PromptMiniModal
  },
  mixins: [MixRevision],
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
  },
  mounted() {
    this.type_object = 'product';
  }
};
</script>
<style>
.table_content {
  min-width: 800px !important;
}
.edit_pen {
  border-bottom: 1px solid rgb(105, 105, 105);
  height: 20px;
}
</style>
