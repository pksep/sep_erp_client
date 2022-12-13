<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="3" style='font-size: 12px'>Кол-во: {{ allCbed.length }}</th>
    </tr>
    <tbody class='fixed_table_10'>
      <tr>
        <th colspan="3" scope="col">Сборочная единица (Тип СБ)</th>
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
      v-for='cb in allCbed' 
      :key='cb'
      class='td-row'
      @dblclick='e => setObject(cb, e.target.parentElement)'
      >
      <td>{{ cb.articl }}</td>
      <td>{{ cb.name }}
        <span class='exclamation_item' v-if='cb.attention'>!</span>
      </td>
      <td class="center">
        <div class="edit_pen" :contenteditable="true" @keyup.enter="e => updateKolvo(cb, e)">
          {{ cb.cbed_kolvo }}
        </div>
      </td>
    </tr>
  </table>
  <CbedModalInfo
    :id='open_cbed'
    :key='cbedModalKey'
    v-if='open_cbed'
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
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations} from 'vuex';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import PromptMiniModal from '@/components/PromptMiniModal';

export default {
  data() {
    return {
      selected: null,
      tr: null,

      open_cbed: null,
      cbedModalKey: null,
      
      keyPromptModal: null,
      update_kolvo: null
    }
  },
  components: {
    CbedModalInfo,
    PromptMiniModal
  },
  computed: mapGetters(['allCbed']),
  methods: {
    ...mapMutations(['searchCbed']),
    unmount_prompt(val) {
      if (val) {
        // update kolvo
      }
      this.keyPromptModal = null;
    },
    async setObject(cbed, e) {
      this.selected = cbed;
      this.tr = eSelectSpan(this.tr, e);

      if (!cbed.id) return false;
      this.open_cbed = cbed.id;
      this.cbedModalKey = random(1, 999);
    },
    keySearch(str) {
      this.searchCbed(String(str));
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
    width: fit-content !important;
  }
  .edit_pen {
    border-bottom: 1px solid rgb(105, 105, 105);
    height: 20px;
  }
  </style>