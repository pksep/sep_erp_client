<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="4" style="font-size: 12px">
        Кол-во: {{ state.allCbed.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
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
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr v-for="cb in state.allCbed" :key="cb" class="td-row">
      <td @dblclick="e => setObject(cb, e.target.parentElement)">
        {{ cb.articl }}
      </td>
      <td @dblclick="e => setObject(cb, e.target.parentElement)">
        {{ cb.name }}
        <span class="exclamation_item" v-if="cb.attention">!</span>
      </td>
      <td class="center">{{ cb?.update_kolvo || cb.cbed_kolvo }}</td>
      <td class="center">
        <div
          class="edit_pen"
          :contenteditable="true"
          @keyup.enter="e => updateKolvo(cb, e)"
        >
          {{ cb.cbed_kolvo }}
        </div>
      </td>
    </tr>
  </table>
  <CbedModalInfo
    :id="state.open_cbed"
    :key="state.cbedModalKey"
    v-if="state.open_cbed"
  />
  <PromptMiniModal
    v-if="state.keyPromptModal"
    :key="state.keyPromptModal"
    :text="'Изменить количество на: ' + state.update_kolvo + ' ?'"
    @unmount="unmount_prompt"
  />
</template>
<script setup>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import PromptMiniModal from '@/UI/PromptMiniModal';
import { reactive, onMounted, computed } from 'vue';
import { useStore } from 'vuex';
import revisionTable from '@/mixins/composable/revision_table';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();
const store = useStore();
const emit = defineEmits(['unmount']);
const state = reactive({
  tr: null,
  update_kolvo: null,
  keyPromptModal: null,
  selected: null,
  type_object: null,
  open_cbed: null,
  cbedModalKey: null,
  allCbed: computed(() => cbedStore.allCbed)
});

const { updateKolvo, unmount_prompt } = revisionTable(state, emit);

const setObject = async (cbed, e) => {
  state.selected = cbed;
  state.tr = eSelectSpan(state.tr, e);

  if (!cbed.id) return false;
  state.open_cbed = cbed.id;
  state.cbedModalKey = random(1, 999);
};

const keySearch = str => {
  store.commit('searchCbed', String(str));
};

onMounted(() => {
  state.type_object = 'cbed';
});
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
