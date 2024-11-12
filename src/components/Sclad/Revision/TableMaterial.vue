<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="4" style="font-size: 12px">
          Кол-во: {{ state.getAllMaterials.length }}
        </th>
      </tr>
    </thead>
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
    <tbody>
      <tr v-for="mat in state.getAllMaterials" :key="mat" class="td-row">
        <td
          @click="e => setObject(mat, (e.target as HTMLElement).parentElement)"
        >
          {{ mat?.material?.name }}
        </td>
        <td
          @click="e => setObject(mat, (e.target as HTMLElement).parentElement)"
        >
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
    </tbody>
  </table>

  <ModalPromptMini
    v-if="state.keyPromptModal"
    :key="state.keyPromptModal"
    :text="'Изменить количество на: ' + state.update_kolvo + ' ?'"
    @unmount="unmount_prompt"
  />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalPromptMini from '@/UI/ModalPromptMini';
import useRevisionTable from '@/extensions/use-revision-table';
import { reactive, onMounted, computed } from 'vue';
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();

const emit = defineEmits(['unmount']);

const state = reactive({
  tr: null,
  update_kolvo: null,
  keyPromptModal: null,
  selected: null,
  type_object: null,
  getAllMaterials: computed(() => materialStore.getAllMaterials)
});
const { updateKolvo, unmount_prompt } = useRevisionTable(state, emit);
const setObject = async (mat, e) => {
  state.selected = mat;

  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  materialStore.searchMaterialMutation(String(str));
};

onMounted(() => {
  state.type_object = 'material';
});
</script>

<style>
.edit_pen {
  border-bottom: 1px solid rgb(105, 105, 105);
  height: 20px;
}
</style>
