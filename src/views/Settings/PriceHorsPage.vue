<template>
  <div data-testid="PriceHorsPage-Container">
    <h3 data-testid="PriceHorsPage-Title-Цены">15. Стоимость норма-часа</h3>
    <div class="cont">
      <table data-testid="PriceHorsPage-PriceTable-Component">
        <thead>
          <tr data-testid="PriceHorsPage-TableHeadRow">
            <th class="width-350" data-testid="PriceHorsPage-TableHead-Name">
              Наименование
            </th>
            <th data-testid="PriceHorsPage-TableHead-Unit">Ед.</th>
            <th data-testid="PriceHorsPage-TableHead-Value">Значение</th>
          </tr>
        </thead>
        <tbody data-testid="PriceHorsPage-TableBody">
          <tr
            class="td-row"
            v-if="state.norm_hours"
            data-testid="PriceHorsPage-TableBody-Row"
          >
            <td data-testid="PriceHorsPage-TableBody-Name">
              Стоимость норма-часа
            </td>
            <td data-testid="PriceHorsPage-TableBody-Unit">руб.</td>
            <td data-testid="PriceHorsPage-TableBody-Value">
              <input
                style="width: 100px"
                type="number"
                min="1"
                v-model="state.norm_hours"
                data-testid="PriceHorsPage-Input-NormHours"
              />
            </td>
          </tr>
        </tbody>
      </table>
      <div
        class="btn-control"
        style="margin-top: 10px"
        v-if="state.hasAcess"
        data-testid="PriceHorsPage-ButtonControl"
      >
        <button
          class="btn-small btn-add"
          @click="update"
          data-testid="PriceHorsPage-Button-Сохранить"
        >
          Сохранить
        </button>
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
