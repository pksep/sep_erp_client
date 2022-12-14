<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="3" style='font-size: 12px'>Кол-во: {{ allDetal().length }}</th>
    </tr>
    <tbody class='fixed_table_10'>
      <tr>
        <th colspan="3" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Кол-во</th>
      </tr>   
      <tr>
        <td colspan="3">
          <Search 
            :placeholder="'Поиск по Артиклу и Наименованию'"
            @unmount='keySearch' 
          />
        </td>
      </tr>
    </tbody>
    <tr 
      v-for='detal in allDetal()' 
      :key='detal'
      class='td-row'
      @dblclick='e => setObject(detal, e.target.parentElement)'
      >
      <td>{{ detal.articl }}</td>
      <td>{{ detal.name }}
        <span class='exclamation_item' v-if='detal.attention'>!</span>
      </td>
      <td class="center">
        <div class="edit_pen" :contenteditable="true" @keyup.enter="e => updateKolvo(detal, e)">
          {{ detal.detal_kolvo }}
        </div>
      </td>
    </tr>
  </table>

  <DetalModal
    :key='detalModalKey'
    v-if='parametrs_detal'
    :id='parametrs_detal'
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
import DetalModal from '@/components/BaseDetal/DetalModal';
import PromptMiniModal from '@/components/PromptMiniModal';
import { mapGetters, mapMutations, mapActions } from 'vuex';

export default {
  data() {
    return {
      selected: null,
      tr: null,

      detalModalKey: null,
			parametrs_detal: null,

      keyPromptModal: null,
      update_kolvo: null
    }
  },
  components: {
    DetalModal,
    PromptMiniModal
  },
  computed: mapGetters(['allDetal']),
  methods: {
    ...mapActions(['putRemainsDetal']),
    ...mapMutations(['filterDetalToArticle']),
    async unmount_prompt(val) {
      this.keyPromptModal = null;
      if (!val) return false;

      const data = {
        new_kolvo: this.update_kolvo,
        id: this.selected.id,
      };
      
      const result = await this.putRemainsDetal(data);
      if (result) return showMessage('', 'Количество изменено', 's');
    },
    async setObject(detal, e) {
      this.selected = detal;
      this.tr = eSelectSpan(this.tr, e);

      if (!detal.id) return false;
      this.parametrs_detal = detal.id;
      this.detalModalKey = random(1, 999);
    },
    keySearch(str) {
      this.filterDetalToArticle(String(str));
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