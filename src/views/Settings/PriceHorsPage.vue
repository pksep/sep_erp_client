<template>
  <div>
    <h3>15. Стоимость норма-часа</h3>
    <div class="cont">
      <table>
        <thead>
          <tr>
            <th class="width-350">Наименование</th>
            <th>Ед.</th>
            <th>Значение</th>
          </tr>
        </thead>
        <tbody>
          <tr class="td-row" v-if="state.norm_hours">
            <td>Стоимость норма-часа</td>
            <td>руб.</td>
            <td>
              <input
                style="width: 100px"
                type="number"
                min="1"
                v-model="state.norm_hours"
              />
            </td>
          </tr>
        </tbody>
      </table>
      <div class="btn-control" style="margin-top: 10px" v-if="state.hasAcess">
        <button class="btn-small btn-add" @click="update">Сохранить</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils/';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNormHoursStore } from '@/stores/norm-hours';

const authStore = useAuthStore();
const normHoursStore = useNormHoursStore();

const state = reactive({
  norm_hours: computed(() => normHoursStore.getNormHours),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'normHours', true)
  )
});

const update = async () => {
  const res = await normHoursStore.fetchUpdateNormHours(state.norm_hours);

  if (res) showMessage('', 'Значение успешно обновлено', 's');
  else showMessage('', 'Произошла ошибка при обновлении значения', 'e');
};

onMounted(async () => {
  await normHoursStore.fetchGetNormHourse();
});
</script>
