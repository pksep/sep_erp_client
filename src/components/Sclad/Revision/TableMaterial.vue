<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style='font-size: 12px'>Кол-во: {{ getOnePodMaterial.length }}</th>
    </tr>
    <tbody class='fixed_table_10'>
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Наименование</th>
        <th>Кол-во</th>
      </tr>   
      <tr>
        <td colspan="2">
          <Search 
            :placeholder="'Поиск по Наименованию'"
            @unmount='keySearch'
          />
        </td>
      </tr>
    </tbody>
    <tr 
      v-for='mat in getOnePodMaterial' 
      :key='mat'
      class='td-row'
      @click='e => setObject(mat, e.target.parentElement)'
      >
      <td>{{ mat.name }}</td>
      <td class="center">
        <div class="edit_pen" :contenteditable="true" @keyup.enter="e => updateKolvo(mat, e)">
          {{ mat.material_kolvo }}
        </div>
      </td>
    </tr>
  </table>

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

export default {
  data() {
    return {
      selected: null,
      tr: null,

      keyPromptModal: null,
      update_kolvo: null
    }
  },
  components: {
    PromptMiniModal
  },
  computed: mapGetters(['getOnePodMaterial']),
  methods: {
    ...mapActions(['putRemainsMaterial']),
    ...mapMutations(['searchMaterialMutation']),
    async unmount_prompt(val) {
      this.keyPromptModal = null;
      if (!val) return false;

      const data = {
        new_kolvo: this.update_kolvo,
        id: this.selected.id,
      };
      console.log(data);
      const result = await this.putRemainsMaterial(data);
      if (result) return showMessage('', 'Количество изменено', 's');
    },
    async setObject(mat, e) {
      this.selected = mat;
      console.log(mat)

      this.tr = eSelectSpan(this.tr, e);
    },
    keySearch(str) {
      this.searchMaterialMutation(String(str));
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
  .edit_pen {
    border-bottom: 1px solid rgb(105, 105, 105);
    height: 20px;
  }
  </style>