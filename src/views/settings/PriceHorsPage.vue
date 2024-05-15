<template>
  <div>
    <h3>15. Стоимость норма-часа</h3>
    <div class="cont">
      <table>
        <tr>
          <th class="width-350">Наименование</th>
          <th>Ед.</th>
          <th>Значение</th>
        </tr>
        <tr class="td-row" v-if="state.norm_hours">
          <td>Стоимость норма-часа</td>
          <td>руб.</td>
          <td>
            <input
              style="width: 100px"
              type="number"
              min="1"
              v-model="state.norm_hours.value"
            />
          </td>
        </tr>
      </table>
      <div class="btn-control" style="margin-top: 10px" v-if="state.hasAcess">
        <button class="btn-small btn-add" @click="update">Сохранить</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStore } from 'vuex';
import { showMessage } from '@/js/';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
const store = useStore();
const authStore = useAuthStore();
const state = reactive({
  norm_hours: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'normHours', true)
  )
});

const getNormHours = computed(() => store.getters.getNormHours);

const update = async () => {
  const res = await store.dispatch('fetchUpdateNormHours', state.norm_hours);

  if (res) showMessage('', 'Значение успешно обновлено', 's');
  else showMessage('', 'Произошла ошибка при обновлении значения', 'e');
};

onMounted(async () => {
  await store.dispatch('fetchGetNormHourse');
  state.norm_hours = getNormHours;
});
</script>
