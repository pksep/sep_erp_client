<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="4" style="font-size: 12px">
        Кол-во: {{ allDetal().length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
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
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr v-for="detal in allDetal()" :key="detal" class="td-row">
      <td @dblclick="e => setObject(detal, e.target.parentElement)">
        {{ detal.articl }}
      </td>
      <td @dblclick="e => setObject(detal, e.target.parentElement)">
        {{ detal.name }}
        <span class="exclamation_item" v-if="detal.attention">!</span>
      </td>
      <td class="center">{{ detal?.update_kolvo || detal.detal_kolvo }}</td>
      <td class="center">
        <div
          class="edit_pen"
          :contenteditable="true"
          @keyup.enter="e => updateKolvo(detal, e)"
        >
          {{ detal.detal_kolvo }}
        </div>
      </td>
    </tr>
  </table>

  <DetalModal
    :key="detalModalKey"
    v-if="parametrs_detal"
    :acess="hasAcess"
    :id="parametrs_detal"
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
import DetalModal from '@/components/BaseDetal/DetalModal';
import PromptMiniModal from '@/UI/PromptMiniModal';

export default {
  data() {
    return {
      tr: null,

      detalModalKey: null,
      parametrs_detal: null
    };
  },
  components: {
    DetalModal,
    PromptMiniModal
  },
  mixins: [MixRevision],
  computed: {
    ...mapGetters(['allDetal', 'hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess('sclad', 'changeEverything', 'revision', true);
    }
  },
  methods: {
    ...mapMutations(['filterDetalToArticle']),

    async setObject(detal, e) {
      this.selected = detal;
      this.tr = eSelectSpan(this.tr, e);

      if (!detal.id) return false;
      this.parametrs_detal = detal.id;
      this.detalModalKey = random(1, 999);
    },
    keySearch(str) {
      this.filterDetalToArticle(String(str));
    }
  },
  mounted() {
    this.type_object = 'detal';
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
