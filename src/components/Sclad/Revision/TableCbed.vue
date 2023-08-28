<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="4" style='font-size: 12px'>Кол-во: {{ allCbed.length }}</th>
    </tr>
    <tbody class='fixed_table_10'>
      <tr>
        <th colspan="2" scope="col">Сборочная единица (Тип СБ)</th>
        <th colspan="2" scope="col">Количество</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Текущее</th>
        <th>Фактическое</th>
      </tr>   
      <tr>
        <td colspan="4">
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
      >
      <td @dblclick='e => setObject(cb, e.target.parentElement)'>{{ cb.articl }}</td>
      <td @dblclick='e => setObject(cb, e.target.parentElement)'>{{ cb.name }}
        <span class='exclamation_item' v-if='cb.attention'>!</span>
      </td>
       <td class="center">{{ cb?.update_kolvo || cb.cbed_kolvo  }}</td>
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
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations } from 'vuex';
import MixRevision from '@/mixins/revision_table';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import PromptMiniModal from '@/components/PromptMiniModal';

export default {
  data() {
    return {
      tr: null,

      open_cbed: null,
      cbedModalKey: null,
    }
  },
  components: {
    CbedModalInfo,
    PromptMiniModal
  },
  mixins: [MixRevision],
  computed: mapGetters(['allCbed']),
  methods: {
    ...mapMutations(['searchCbed']),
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
  },
  mounted() {
    this.type_object = 'cbed';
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