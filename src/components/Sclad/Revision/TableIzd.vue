<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="4" style='font-size: 12px'>Кол-во: {{ allProduct.length }}</th>
    </tr>
    <tbody class='fixed_table_10'>
      <tr>
        <th colspan="4" scope="col">Изделие</th>
      </tr>
      <tr>
        <th>Заводской номер</th>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Кол-во</th>
      </tr>   
      <tr>
        <td colspan="4">
          <Search 
            :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
            @unmount='keySearch' 
          />
        </td>
      </tr>
    </tbody>
    <tr 
      v-for='prod in allProduct' 
      :key='prod'
      class='td-row'
      @dblclick='e => setObject(prod, e.target.parentElement)'
      >
      <td>{{ prod.fabricNumber }}</td>
      <td>{{ prod.articl }}</td>
      <td>{{ prod.name }}</td>
      <td class="center">
        <div class="edit_pen" :contenteditable="true" @keyup.enter="e => updateKolvo(prod, e)">
          {{ prod.product_kolvo }}
        </div>
      </td>
    </tr>
  </table>

  <ProductModalInfo
    :id='parametrs_product'
    :key='productModalKey'
    v-if='parametrs_product'
  />
  <PromptMiniModal 
    v-if="keyPromptModal"
    :key="keyPromptModal"
    :text="'Изменить количество на: ' + update_kolvo + ' ?'"
    @unmount="unmount_prompt"
  />
</template>
<script>
import { showMessage } from '@/js/';
import { random, isNaN } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import PromptMiniModal from '@/components/PromptMiniModal';
import { mapGetters, mapMutations, mapActions } from 'vuex';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';

export default {
  data() {
    return {
      selected: null,
      tr: null,

      parametrs_product: null,
      productModalKey: null,

      keyPromptModal: null,
      update_kolvo: null
    }
  },
  components: {
    ProductModalInfo,
    PromptMiniModal
  },
  computed: mapGetters(['allProduct']),
  methods: {
    ...mapActions(['putRemainsProduct']),
    ...mapMutations(['searchProduct']),
    async unmount_prompt(val) {
      this.keyPromptModal = null;
      if (!val) return false;

      const data = {
        new_kolvo: this.update_kolvo,
        id: this.selected.id,
      };
      console.log(data);
      const result = await this.putRemainsProduct(data);
      if (result) return showMessage('', 'Количество изменено', 's');
    },
    async setObject(prod, e) {
      this.selected = prod;
      console.log(prod);
      this.tr = eSelectSpan(this.tr, e);

      if (!prod.id) return false;

      this.parametrs_product = prod.id;
      this.productModalKey = random(1, 999);
    },
    keySearch(str) {
      this.searchProduct(String(str));
    },
    updateKolvo(obj, e) {
      e.target.innerText = e.target.innerText.replace(/\n/g,'');
      let it = e.target.innerText;
      it = Number(it);

      if (isNaN(it) || it === '') {
        e.target.innerText = 0;
        it = 0;
        return showMessage('', 'Неверно переданы параметры', 'e');
      }
      
      this.selected = obj;
      this.update_kolvo = it;
      this.keyPromptModal = random(1, 999);
    }
  }
}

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