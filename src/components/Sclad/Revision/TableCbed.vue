<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="4" style="font-size: 12px">
          Кол-во: {{ state.allCbed.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Сборочная единица (Тип СБ)</th>
        <th colspan="2" scope="col">Количество</th>
      </tr>
      <tr>
        <th>Обозначение</th>
        <th>Наименование</th>
        <th>Текущее</th>
        <th>Фактическое</th>
      </tr>
      <tr>
        <td colspan="4">
          <Search
            :placeholder="'Поиск по Обозначению и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr v-for="cb in state.allCbed" :key="cb" class="td-row">
        <td
          @dblclick="
            e => setObject(cb, (e.target as HTMLElement).parentElement)
          "
        >
          {{ cb.designation }}
        </td>
        <td
          @dblclick="
            e => setObject(cb, (e.target as HTMLElement).parentElement)
          "
        >
          {{ cb.name }}
          <span class="exclamation_item" v-if="cb.attention">!</span>
        </td>
        <td class="center">{{ cb?.update_kolvo || cb.quantity }}</td>
        <td class="center">
          <div
            class="edit_pen"
            :contenteditable="true"
            @keyup.enter="e => updateKolvo(cb, e)"
          >
            {{ cb.quantity }}
          </div>
        </td>
      </tr>
    </tbody>
  </table>
  <ModalCbed
    :id="state.open_cbed"
    :key="state.cbedModalKey"
    v-if="state.open_cbed"
  />
  <ModalPromptMini
    v-if="state.keyPromptModal"
    :key="state.keyPromptModal"
    :text="'Изменить количество на: ' + state.update_kolvo + ' ?'"
    @unmount="unmount_prompt"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { reactive, onMounted, computed } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import useRevisionTable from '@/extensions/use-revision-table';

const cbedStore = useCbedStore();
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

const { updateKolvo, unmount_prompt } = useRevisionTable(state, emit);

const setObject = async (cbed, e) => {
  state.selected = cbed;
  state.tr = eSelectSpan(state.tr, e);

  if (!cbed.id) return false;
  state.open_cbed = cbed.id;
  state.cbedModalKey = random(1, 999);
};

const keySearch = str => {
  cbedStore.searchCbed(String(str));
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
