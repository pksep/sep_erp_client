<template>
  <div class="scroll-table table_material">
    <table style="width: 200px">
      <tr>
        <th>Категория</th>
      </tr>
      <tr class="td-row" @click="e => instansMaterial(0, e.target)">
        <td>Все</td>
      </tr>
      <tr class="td-row" @click="e => instansMaterial(1, e.target)">
        <td>Материалы</td>
      </tr>
      <tr class="td-row" @click="e => instansMaterial(2, e.target)">
        <td>Покупные детали</td>
      </tr>
      <tr class="td-row" @click="e => instansMaterial(3, e.target)">
        <td>Расходные материалы</td>
      </tr>
    </table>
    <table style="width: 150px">
      <tr>
        <th>Тип</th>
      </tr>
      <tr
        class="td-row"
        v-for="typ of state.alltypeMaterials"
        :key="typ"
        @click="e => clickMat(typ, 'type', e.target)"
      >
        <td>{{ typ.name }}</td>
      </tr>
    </table>
    <table style="width: 150px">
      <tr>
        <th>Подтип</th>
      </tr>
      <tr
        class="td-row"
        v-for="p_type of state.allSubTypeMaterial"
        :key="p_type"
        @click="e => clickMat(p_type, undefined, e.target)"
      >
        <td>{{ p_type.name }}</td>
      </tr>
    </table>
  </div>
</template>

<script setup>
import { eSelectSpan } from '@/js/methods';

import { reactive, onMounted, computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

const state = reactive({
  alltypeMaterials: computed(() => store.getters.alltypeMaterials),
  allSubTypeMaterial: computed(() => store.getters.allSubTypeMaterial)
});

const instansMaterial = (instans, span) => {
  state.span = eSelectSpan(state.span, span);
  if (state.instansLet == instans) return 0;

  store.commit('getInstansMaterial', instans);
  state.instansLet = instans;
};

const clickMat = (mat, type = 'podT', e) => {
  store.commit('filterByNameMaterial', mat);
  if (type == 'type') {
    if (mat.instance_type == 1) {
      store.commit('getInstansMaterial', 1);
      state.instansLet = 1;
    } else store.commit('filterMaterialBySubtype', mat.subtypeMaterial);
    state.e_type_material = eSelectSpan(state.e_type_material, e);
  } else state.e_ptype_material = eSelectSpan(state.e_ptype_material, e);
};

onMounted(async () => {
  store.commit('clearCascheMaterial');

  await store.dispatch('getAllTypeMaterial');
  await store.dispatch('getAllSubtypeMaterial');
});
</script>

<style scoped>
.table_material {
  height: 600px;
}
.table_material > table {
  height: fit-content;
}
.scroll-table {
  width: fit-content;
}
</style>
