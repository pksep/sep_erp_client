<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="4" style="font-size: 12px">
        Кол-во: {{ getOneSubtypeMaterial.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Материалы</th>
        <th colspan="2" scope="col">Количество</th>
      </tr>
      <tr>
        <th>Тип</th>
        <th>Наименование</th>
        <th>Текущее</th>
        <th>Фактическое</th>
      </tr>
      <tr>
        <td colspan="4">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tr v-for="mat in getOneSubtypeMaterial" :key="mat" class="td-row">
      <td @click="e => setObject(mat, e.target.parentElement)">
        {{ mat?.material?.name }}
      </td>
      <td @click="e => setObject(mat, e.target.parentElement)">
        {{ mat.name }}
      </td>
      <td class="center">{{ mat?.update_kolvo || mat.quantity }}</td>
      <td class="center">
        <div
          class="edit_pen"
          :contenteditable="true"
          @keyup.enter="e => updateKolvo(mat, e)"
        >
          {{ mat.quantity }}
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
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations } from 'vuex';
import MixRevision from '@/mixins/revision_table';
import PromptMiniModal from '@/UI/PromptMiniModal';

export default {
  data() {
    return {
      tr: null
    };
  },
  components: {
    PromptMiniModal
  },
  mixins: [MixRevision],
  computed: mapGetters(['getOneSubtypeMaterial']),
  methods: {
    ...mapMutations(['searchMaterialMutation']),
    async setObject(mat, e) {
      this.selected = mat;

      this.tr = eSelectSpan(this.tr, e);
    },
    keySearch(str) {
      this.searchMaterialMutation(String(str));
    }
  },
  mounted() {
    this.type_object = 'material';
  }
};
</script>

<style>
.edit_pen {
  border-bottom: 1px solid rgb(105, 105, 105);
  height: 20px;
}
</style>
