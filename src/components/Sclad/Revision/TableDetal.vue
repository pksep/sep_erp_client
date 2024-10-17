<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="4" style="font-size: 12px">
          Кол-во: {{ state.allDetal.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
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
            :placeholder="'Поиск по Артиклу и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr v-for="detal in state.allDetal" :key="detal" class="td-row">
        <td
          @dblclick="
            e => setObject(detal, (e.target as HTMLElement).parentElement)
          "
        >
          {{ detal.designation }}
        </td>
        <td
          @dblclick="
            e => setObject(detal, (e.target as HTMLElement).parentElement)
          "
        >
          {{ detal.name }}
          <span class="exclamation_item" v-if="detal.attention">!</span>
        </td>
        <td class="center">{{ detal?.update_kolvo || detal.quantity }}</td>
        <td class="center">
          <div
            class="edit_pen"
            :contenteditable="true"
            @keyup.enter="e => updateKolvo(detal, e)"
          >
            {{ detal.quantity }}
          </div>
        </td>
      </tr>
    </tbody>
  </table>

  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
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
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalPromptMini from '@/UI/ModalPromptMini';
import useRevisionTable from '@/extensions/use-revision-table';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';

const detalStore = useDetalStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount']);
const state = reactive({
  tr: null,
  update_kolvo: null,
  keyPromptModal: null,
  selected: null,
  type_object: null,
  detalModalKey: null,
  parametrs_detal: null,
  allDetal: computed(() => detalStore.allDetal),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'revision', true)
  )
});

const { updateKolvo, unmount_prompt } = useRevisionTable(state, emit);
const setObject = async (detal, e) => {
  state.selected = detal;
  state.tr = eSelectSpan(state.tr, e);

  if (!detal.id) return false;
  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const keySearch = str => {
  detalStore.filterDetalToDesignation(String(str));
};

onMounted(() => {
  state.type_object = 'detal';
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
